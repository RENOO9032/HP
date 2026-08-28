"use client";

import { useEffect, useRef } from "react";
import { useJourney } from "@/components/journey/JourneyProvider";
import { planetsById } from "@/content/planets";
import type { PlanetId } from "@/types/content";
import { ui } from "@/content/ui";
import { t } from "@/lib/i18n";
import { ContactActions } from "./ContactActions";
import { ObserveVisualization } from "./ObserveVisualization";

/**
 * 要件 §7.3: 惑星詳細。
 * 3Dの上に重ねる読みやすいHTMLパネル。本文を3Dの中に描画しない。
 * PC: 画面右側 約40% / スマートフォン: 画面下側 約58%
 */
export function PlanetPanel({
  planetId,
  visible,
  observing,
  inFlight,
  onToggleObserve,
}: {
  planetId: PlanetId | null;
  visible: boolean;
  observing: boolean;
  /** 自由操縦から接舷して開いた場合は「操縦に戻る」を出す */
  inFlight: boolean;
  onToggleObserve: () => void;
}) {
  const { locale, isTraveling, undock } = useJourney();
  const scrollRef = useRef<HTMLDivElement>(null);

  // 惑星を移動したら本文を先頭に戻す
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [planetId]);

  if (!planetId) return null;
  const planet = planetsById[planetId];

  // 要件 §12.2: 航行中はUIを一時的に引っ込める
  const stateClass = !visible
    ? "pointer-events-none translate-y-6 opacity-0"
    : isTraveling
      ? "pointer-events-none translate-y-3 opacity-0"
      : "pointer-events-auto translate-y-0 opacity-100";

  return (
    <section
      aria-label={`${planet.name} — ${t(planet.theme, locale)}`}
      inert={!visible}
      aria-hidden={!visible}
      className={`fixed inset-x-0 top-[42svh] bottom-0 z-20 border-t border-white/10 bg-space/85 backdrop-blur-xl transition-all duration-500 md:inset-y-0 md:right-0 md:left-auto md:w-[42vw] md:max-w-[560px] md:min-w-[400px] md:border-t-0 md:border-l ${stateClass}`}
    >
      <div
        ref={scrollRef}
        className="scroll-thin h-full overflow-y-auto overscroll-contain px-5 pt-6 pb-28 sm:px-8 md:pt-16"
      >
        <p
          className="font-display text-[10px] tracking-[0.36em] uppercase"
          style={{ color: planet.accentColor }}
        >
          {t(ui.planetLabel, locale)} {String(planet.order).padStart(2, "0")}
        </p>

        <h2 className="mt-2 font-display text-3xl leading-tight font-semibold tracking-[0.06em] sm:text-4xl">
          {planet.name}
        </h2>
        <p className="mt-1 text-sm text-lunar">{t(planet.theme, locale)}</p>

        {inFlight ? (
          <button
            type="button"
            onClick={undock}
            className="mt-5 flex min-h-[44px] items-center gap-2 rounded-full border border-quantum/40 px-5 font-display text-[11px] tracking-[0.16em] text-quantum transition-colors hover:bg-quantum/10"
          >
            <span aria-hidden="true">←</span>
            {t(ui.resumeFlight, locale).toUpperCase()}
          </button>
        ) : null}

        <p className="mt-4 text-[11px] text-quantum/80">
          {t(ui.touchHint, locale)}
        </p>

        <blockquote
          className="mt-6 border-l-2 pl-4 font-serif text-[15px] leading-8 text-starlight/90"
          style={{ borderColor: `${planet.accentColor}66` }}
        >
          {t(planet.message, locale)}
        </blockquote>

        <p className="mt-6 text-sm leading-7 text-starlight/85">
          {t(planet.summary, locale)}
        </p>

        <div className="mt-6 space-y-5">
          {planet.body.map((paragraph, index) => (
            <p
              key={index}
              className="text-[13.5px] leading-7 text-lunar sm:text-sm"
            >
              {t(paragraph, locale)}
            </p>
          ))}
        </div>

        {planet.id === "quantum" ? (
          <ObserveVisualization
            locale={locale}
            observing={observing}
            onToggle={onToggleObserve}
          />
        ) : null}

        {planet.facts.length > 0 ? (
          <ul className="mt-7 space-y-2 border-t border-white/10 pt-6">
            {planet.facts.map((fact, index) => (
              <li
                key={index}
                className="flex gap-3 text-[13px] leading-6 text-lunar"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 h-1 w-1 shrink-0 rounded-full"
                  style={{ background: planet.accentColor }}
                />
                <span>{t(fact, locale)}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {planet.id === "horizon" ? (
          <div className="mt-8 border-t border-white/10 pt-6">
            <h3 className="font-display text-[10px] tracking-[0.32em] text-cosmic uppercase">
              {t(ui.contact, locale)}
            </h3>
            <ContactActions locale={locale} />
          </div>
        ) : null}

        {planet.links && planet.links.length > 0 ? (
          <ul className="mt-6 space-y-2">
            {planet.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-xs text-quantum underline underline-offset-4 hover:text-starlight"
                >
                  {t(link.label, locale)}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
