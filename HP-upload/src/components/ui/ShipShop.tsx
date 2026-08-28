"use client";

import { useEffect, useRef } from "react";
import { useJourney } from "@/components/journey/JourneyProvider";
import {
  accentColors,
  decorations,
  defaultShipStyle,
  hullColors,
  patternOptions,
  shopCopy,
  trailOptions,
  wingOptions,
  type ColorOption,
} from "@/content/shipShop";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/content";

function Swatches({
  options,
  current,
  locale,
  onPick,
}: {
  options: ColorOption[];
  current: string;
  locale: Locale;
  onPick: (value: string) => void;
}) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = current === option.value;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onPick(option.value)}
            aria-pressed={selected}
            title={t(option.label, locale)}
            className={`flex h-11 w-11 items-center justify-center rounded-full border-[3px] transition-transform duration-200 hover:scale-110 ${
              selected ? "scale-110" : ""
            }`}
            style={{
              borderColor: selected ? "#2A2A28" : "rgba(42,42,40,0.18)",
              background: option.value,
            }}
          >
            <span className="sr-only">{t(option.label, locale)}</span>
            {selected ? (
              <svg width="14" height="14" viewBox="0 0 10 10" aria-hidden="true">
                <path
                  d="M1.6 5.2 3.9 7.5 8.4 2.6"
                  fill="none"
                  stroke="#2A2A28"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/** 文字で選ぶ項目。かざり・つばさ・航跡・もようで使い回す */
function Choices<T extends string>({
  options,
  current,
  locale,
  onPick,
}: {
  options: { id: T; label: { ja: string; en: string } }[];
  current: T;
  locale: Locale;
  onPick: (id: T) => void;
}) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = current === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onPick(option.id)}
            aria-pressed={selected}
            className={`min-h-[44px] rounded-full border-2 px-4 font-display text-[11px] font-bold tracking-[0.1em] transition-transform duration-200 hover:scale-105 ${
              selected
                ? "border-[#2A2A28] bg-[#2A2A28] text-[#FDFBF3]"
                : "border-[#2A2A28]/20 text-[#2A2A28]"
            }`}
          >
            {t(option.label, locale)}
          </button>
        );
      })}
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-5">
      <h3 className="font-display text-[11px] font-bold tracking-[0.18em] text-[#5B5B55] uppercase">
        {title}
      </h3>
      {children}
    </div>
  );
}

/**
 * 宇宙船ドック。見た目だけを変えられる。
 * 選んだ内容は localStorage に残り、次に来たときも同じ機体で始まる。
 */
export function ShipShop() {
  const { shopOpen, setShop, ship, setShip, locale } = useJourney();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!shopOpen) return;
    // preventScroll を付けないと、下にあるボタンへスクロールしてしまう
    closeRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setShop(false);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [shopOpen, setShop]);

  if (!shopOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center px-4 pb-6 sm:items-center sm:pb-0">
      <button
        type="button"
        aria-label={t(shopCopy.done, locale)}
        onClick={() => setShop(false)}
        className="absolute inset-0 cursor-default bg-space/70 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shop-title"
        className="animate-drift-in scroll-thin relative max-h-[86svh] w-full max-w-lg overflow-y-auto rounded-3xl border-2 border-solar bg-[#FDFBF3] p-5 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="shop-title"
              className="font-display text-lg font-bold tracking-[0.08em] text-[#2A2A28]"
            >
              {t(shopCopy.title, locale)}
            </h2>
            <p className="mt-1 text-[13px] leading-6 text-[#5B5B55]">
              {t(shopCopy.lead, locale)}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-solar/25 px-3 py-1 font-display text-[10px] font-bold tracking-[0.1em] text-[#7C4A03]">
            {t(shopCopy.free, locale)}
          </span>
        </div>

        <Section title={t(shopCopy.hull, locale)}>
          <Swatches
            options={hullColors}
            current={ship.hull}
            locale={locale}
            onPick={(hull) => setShip({ hull })}
          />
        </Section>

        <Section title={t(shopCopy.pattern, locale)}>
          <Choices
            options={patternOptions}
            current={ship.pattern}
            locale={locale}
            onPick={(pattern) => setShip({ pattern })}
          />
        </Section>

        <Section title={t(shopCopy.accent, locale)}>
          <Swatches
            options={accentColors}
            current={ship.accent}
            locale={locale}
            onPick={(accent) => setShip({ accent })}
          />
        </Section>

        <Section title={t(shopCopy.wings, locale)}>
          <Choices
            options={wingOptions}
            current={ship.wings}
            locale={locale}
            onPick={(wings) => setShip({ wings })}
          />
        </Section>

        <Section title={t(shopCopy.trail, locale)}>
          <Choices
            options={trailOptions}
            current={ship.trail}
            locale={locale}
            onPick={(trail) => setShip({ trail })}
          />
        </Section>

        <Section title={t(shopCopy.decoration, locale)}>
          <Choices
            options={decorations}
            current={ship.decoration}
            locale={locale}
            onPick={(decoration) => setShip({ decoration })}
          />
        </Section>

        <div className="mt-7 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShip(defaultShipStyle)}
            className="min-h-[44px] rounded-full px-4 font-display text-[11px] font-semibold tracking-[0.1em] text-[#6B6B66] hover:text-[#2A2A28]"
          >
            {t(shopCopy.reset, locale)}
          </button>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setShop(false)}
            className="min-h-[48px] rounded-full bg-[#2A2A28] px-7 font-display text-xs font-bold tracking-[0.14em] text-[#FDFBF3] transition-transform duration-200 hover:scale-105"
          >
            {t(shopCopy.done, locale)}
          </button>
        </div>
      </div>
    </div>
  );
}
