"use client";

import { useEffect, useRef, useState } from "react";
import { useJourney } from "@/components/journey/JourneyProvider";
import { planetsById } from "@/content/planets";
import { rideCopy, ridesById } from "@/content/rides";
import { ui } from "@/content/ui";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { flightInput } from "@/lib/flightInput";
import { t } from "@/lib/i18n";
import type { FlightTelemetry } from "@/components/experience/FlightControls";

/** タッチ操作用のバーチャルスティック */
function Joystick({ label }: { label: string }) {
  const padRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activePointer = useRef<number | null>(null);

  const update = (event: React.PointerEvent<HTMLDivElement>) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const radius = rect.width / 2;
    let dx = (event.clientX - centerX) / radius;
    let dy = (event.clientY - centerY) / radius;
    const length = Math.hypot(dx, dy);
    if (length > 1) {
      dx /= length;
      dy /= length;
    }
    setKnob({ x: dx, y: dy });
    flightInput.yaw = -dx;
    flightInput.pitch = dy;
  };

  const release = () => {
    activePointer.current = null;
    setKnob({ x: 0, y: 0 });
    flightInput.yaw = 0;
    flightInput.pitch = 0;
  };

  return (
    <div
      ref={padRef}
      role="application"
      aria-label={label}
      className="pointer-events-auto relative h-32 w-32 touch-none rounded-full border border-white/15 bg-white/5 backdrop-blur-sm"
      onPointerDown={(event) => {
        activePointer.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        update(event);
      }}
      onPointerMove={(event) => {
        if (activePointer.current !== event.pointerId) return;
        update(event);
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <span
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 h-12 w-12 rounded-full border border-quantum/60 bg-quantum/20"
        style={{
          transform: `translate(calc(-50% + ${knob.x * 34}px), calc(-50% + ${knob.y * 34}px))`,
        }}
      />
    </div>
  );
}

function HoldButton({
  label,
  onHold,
  onRelease,
  className = "",
  children,
}: {
  label: string;
  onHold: () => void;
  onRelease: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`pointer-events-auto touch-none rounded-full border backdrop-blur-sm transition-colors ${className}`}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        onHold();
      }}
      onPointerUp={onRelease}
      onPointerCancel={onRelease}
      onPointerLeave={onRelease}
    >
      {children}
    </button>
  );
}

/**
 * 自由操縦中のHUD。
 * 速度・最寄りの惑星・接舷の案内を出し、タッチ端末では操縦系も表示する。
 * 情報は必ずHTMLとして持ち、Canvasの中に閉じ込めない（要件 §11.2）。
 */
export function FlightHUD({
  visible,
  telemetry,
}: {
  visible: boolean;
  telemetry: FlightTelemetry;
}) {
  const { locale, dock, docked, goToMap, flightResume, riding, getOff } =
    useJourney();
  const coarsePointer = useMediaQuery("(pointer: coarse)");
  const [showHelp, setShowHelp] = useState(true);

  const nearest = telemetry.nearest ? planetsById[telemetry.nearest] : null;
  const canDock = visible && telemetry.inRange && !docked && nearest !== null;

  // 操作説明は最初の数秒だけ出す
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setShowHelp(false), 9000);
    return () => window.clearTimeout(timer);
  }, [visible]);

  // E / Enter で接舷、Esc で操縦を終える
  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.key === "e" || event.key === "Enter") && canDock && nearest) {
        event.preventDefault();
        dock(nearest.id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, canDock, nearest, dock]);

  if (!visible) return null;

  /*
   * 乗車中は操作できないので、操縦系のUIは全部引っこめる。
   * 「いま操作を手放している」ことが分かるほうが、乗り物として気持ちがいい。
   */
  if (riding) {
    const ride = ridesById[riding];
    return (
      <div className="pointer-events-none fixed inset-0 z-20">
        <div className="absolute inset-x-0 bottom-24 flex flex-col items-center gap-3 px-4">
          <div
            className="rounded-full border-2 px-5 py-2 backdrop-blur-md"
            style={{
              borderColor: `${ride.color}88`,
              background: "rgba(2,4,10,0.8)",
            }}
          >
            <span
              className="font-display text-[11px] font-bold tracking-[0.14em]"
              style={{ color: ride.color }}
            >
              {t(rideCopy.riding, locale)} — {t(ride.name, locale)}
            </span>
          </div>

          {/*
            乗っているあいだは操作することがないので、
            その時間でこの乗り物の言い訳を読んでもらう。
          */}
          <p className="max-w-md text-balance rounded-2xl bg-space/60 px-4 py-3 text-center text-[12px] leading-6 text-lunar backdrop-blur-md">
            {t(ride.description, locale)}
          </p>
          <button
            type="button"
            onClick={getOff}
            className="pointer-events-auto min-h-[44px] rounded-full border-2 border-white/15 bg-space/70 px-5 font-display text-[11px] font-semibold tracking-[0.12em] text-lunar backdrop-blur-md hover:text-starlight"
          >
            {t(rideCopy.getOff, locale)}
          </button>
        </div>
      </div>
    );
  }

  const speed = Math.round(telemetry.speed * 10) / 10;
  const distance = Number.isFinite(telemetry.nearestDistance)
    ? Math.round(telemetry.nearestDistance)
    : 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-20" aria-live="polite">
      {/* 中央のレティクル */}
      {!docked ? (
        <svg
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-40"
          width="46"
          height="46"
          viewBox="0 0 46 46"
        >
          <circle
            cx="23"
            cy="23"
            r="12"
            fill="none"
            stroke="#22D3EE"
            strokeWidth="0.8"
            strokeDasharray="3 5"
          />
          <path
            d="M23 6v5M23 35v5M6 23h5M35 23h5"
            stroke="#22D3EE"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </svg>
      ) : null}

      {/*
        まだ会っていない住民のうち、いちばん近い人の方向。
        誰なのかは出さない。「あっちに誰かいる」だけを伝える。
      */}
      {telemetry.guide && !docked ? (
        <div className="absolute top-1/2 left-1/2 mt-24 -translate-x-1/2">
          <div className="flex items-center gap-2 rounded-full border border-white/12 bg-space/70 px-3 py-1.5 backdrop-blur-md">
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              aria-hidden="true"
              style={{
                transform: `rotate(${telemetry.guide.bearing}rad)`,
                transition: "transform 200ms",
              }}
            >
              <path
                d="M7 1.5 L11 12 L7 9.4 L3 12 Z"
                fill="#94A3B8"
              />
            </svg>
            <span className="font-display text-[10px] tracking-[0.14em] text-lunar/80">
              {t(ui.someoneOverThere, locale)} {Math.round(telemetry.guide.distance)}{" "}
              {t(ui.distanceUnit, locale)}
            </span>
          </div>
        </div>
      ) : null}

      {/* 計器 */}
      <div className="absolute top-[74px] left-1/2 -translate-x-1/2 text-center">
        <p className="font-display text-[10px] tracking-[0.3em] text-lunar/70 uppercase">
          {speed.toFixed(1)} {t(ui.speedUnit, locale)}
        </p>
        {nearest ? (
          <p className="mt-1 font-display text-[10px] tracking-[0.22em] text-lunar/60">
            {nearest.name} · {distance} {t(ui.distanceUnit, locale)}
          </p>
        ) : null}
      </div>

      {/* 接舷の案内 */}
      {canDock && nearest ? (
        <div className="absolute top-1/2 left-1/2 mt-16 -translate-x-1/2 text-center">
          <button
            type="button"
            onClick={() => dock(nearest.id)}
            className="pointer-events-auto animate-fade-in min-h-[48px] rounded-full border px-6 font-display text-xs tracking-[0.18em] backdrop-blur-md"
            style={{
              borderColor: `${nearest.accentColor}88`,
              color: nearest.accentColor,
              background: `${nearest.accentColor}14`,
            }}
          >
            {t(ui.dock, locale).toUpperCase()} — {nearest.name}
            {!coarsePointer ? (
              <span className="ml-2 text-lunar/70">[E]</span>
            ) : null}
          </button>
        </div>
      ) : null}

      {/* 操作説明 */}
      {showHelp && !coarsePointer && !docked ? (
        <div className="animate-fade-in absolute bottom-24 left-1/2 -translate-x-1/2 rounded-xl border border-white/10 bg-space/70 px-5 py-3 text-center backdrop-blur-md">
          {/* 自動航行から引き継いだ人には、まずそのことを伝える */}
          {flightResume ? (
            <p className="mb-1.5 text-[11px] text-quantum">
              {t(ui.tookControls, locale)}
            </p>
          ) : null}
          <p className="font-display text-[10px] leading-5 tracking-[0.16em] text-lunar">
            {t(ui.flightHelp, locale)}
          </p>
          <p className="mt-1.5 text-[11px] text-quantum/80">
            {t(ui.hintExplore, locale)}
          </p>
        </div>
      ) : null}

      {/* タッチ操作の説明 */}
      {showHelp && coarsePointer && !docked ? (
        <div className="animate-fade-in absolute inset-x-6 bottom-[13.5rem] rounded-xl border border-white/10 bg-space/70 px-4 py-3 text-center backdrop-blur-md">
          <p className="text-[11px] leading-5 text-lunar">
            {t(ui.flightHelpTouch, locale)}
          </p>
          <p className="mt-1.5 text-[11px] text-quantum/80">
            {t(ui.hintExplore, locale)}
          </p>
        </div>
      ) : null}

      {/* タッチ操作 */}
      {coarsePointer && !docked ? (
        <div className="absolute inset-x-0 bottom-20 flex items-end justify-between px-5">
          <Joystick label={t(ui.steer, locale)} />
          <div className="flex flex-col items-center gap-3">
            <HoldButton
              label={t(ui.boost, locale)}
              className="h-14 w-14 border-white/15 bg-white/5 font-display text-[10px] tracking-[0.14em] text-lunar"
              onHold={() => {
                flightInput.boost = true;
              }}
              onRelease={() => {
                flightInput.boost = false;
              }}
            >
              ▲▲
            </HoldButton>
            <HoldButton
              label={t(ui.thrust, locale)}
              className="h-24 w-24 border-quantum/50 bg-quantum/15 font-display text-[11px] tracking-[0.14em] text-quantum"
              onHold={() => {
                flightInput.thrust = 1;
              }}
              onRelease={() => {
                flightInput.thrust = 0;
              }}
            >
              {t(ui.thrust, locale)}
            </HoldButton>
          </div>
        </div>
      ) : null}

      {/* 操縦をやめる */}
      <button
        type="button"
        onClick={goToMap}
        className="pointer-events-auto absolute top-[74px] right-4 min-h-[44px] rounded-full border border-white/15 bg-space/70 px-4 font-display text-[10px] tracking-[0.16em] text-lunar backdrop-blur-md hover:text-starlight sm:right-6"
      >
        {t(ui.exitFlight, locale).toUpperCase()}
      </button>
    </div>
  );
}
