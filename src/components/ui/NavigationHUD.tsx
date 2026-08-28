"use client";

import Link from "next/link";
import { useJourney } from "@/components/journey/JourneyProvider";
import { planets } from "@/content/planets";
import { profile } from "@/content/profile";
import { ui } from "@/content/ui";
import { localeHref, t } from "@/lib/i18n";
import { LanguageToggle } from "./LanguageToggle";
import { SoundToggle } from "./SoundToggle";

/**
 * 要件 §7.3: NEXT PLANET / STAR MAP / QUICK PROFILE を常時利用できるようにする。
 * 要件 FR-06: 訪問済みの惑星と現在地を示す。
 */
export function NavigationHUD({
  onOpenBook,
  metCount,
}: {
  onOpenBook: () => void;
  /** 何人に会ったか。0人のうちはボタンを出さない */
  metCount: number;
}) {
  const {
    view,
    locale,
    visited,
    activePlanet,
    isTraveling,
    goToMap,
    goToIntro,
    startFlight,
    selectNextPlanet,
    selectPlanet,
    skip,
  } = useJourney();

  const showJourneyChrome = view !== "intro";

  return (
    <>
      {/* 上部バー */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-3 px-4 py-4 sm:px-6">
        <button
          type="button"
          onClick={goToIntro}
          className={`pointer-events-auto flex min-h-[44px] flex-col justify-center rounded-lg px-2 text-left transition-opacity ${
            showJourneyChrome ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <span className="font-display text-xs font-medium tracking-[0.22em]">
            {profile.name}
          </span>
          <span className="font-display text-[9px] tracking-[0.18em] text-lunar">
            {profile.tagline}
          </span>
        </button>

        <div className="flex items-center gap-2">
          {/* 誰かに会ってから出る。最初から並んでいると意味が分からないため */}
          {metCount > 0 ? (
            <button
              type="button"
              onClick={onOpenBook}
              className="pointer-events-auto flex min-h-[44px] items-center gap-2 rounded-full border-2 border-white/15 bg-space/70 px-4 font-display text-[11px] font-semibold tracking-[0.12em] text-lunar backdrop-blur-md transition-colors hover:border-white/40 hover:text-starlight"
            >
              {t(ui.villagerBook, locale)}
              <span className="text-starlight">{metCount}</span>
            </button>
          ) : null}
          <SoundToggle />
          <LanguageToggle />
        </div>
      </header>

      {/* 進行状況 */}
      {showJourneyChrome ? (
        <nav
          aria-label={t(ui.progress, locale)}
          className="pointer-events-none fixed top-[68px] left-4 z-30 hidden flex-col gap-2 sm:left-6 md:flex"
        >
          {planets.map((planet) => {
            const isActive = activePlanet === planet.id;
            const isVisited = visited.includes(planet.id);
            return (
              <button
                key={planet.id}
                type="button"
                onClick={() => selectPlanet(planet.id)}
                aria-current={isActive ? "true" : undefined}
                className="pointer-events-auto group flex h-6 items-center gap-2"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full transition-all"
                  style={{
                    background: isActive
                      ? planet.accentColor
                      : isVisited
                        ? "#94A3B8"
                        : "#334155",
                    boxShadow: isActive
                      ? `0 0 10px ${planet.accentColor}`
                      : undefined,
                    transform: isActive ? "scale(1.6)" : undefined,
                  }}
                />
                <span
                  className={`font-display text-[9px] tracking-[0.2em] transition-colors ${
                    isActive
                      ? "text-starlight"
                      : "text-lunar/0 group-hover:text-lunar group-focus-visible:text-lunar"
                  }`}
                >
                  {planet.name}
                </span>
              </button>
            );
          })}
        </nav>
      ) : null}

      {/* 下部バー */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          {showJourneyChrome ? (
            <button
              type="button"
              onClick={goToMap}
              className="pointer-events-auto flex min-h-[46px] items-center rounded-full border-2 border-white/15 bg-space/70 px-5 font-display text-[11px] font-semibold tracking-[0.14em] text-starlight backdrop-blur-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-quantum/70"
            >
              {t(ui.starMap, locale).toUpperCase()}
            </button>
          ) : null}

          {/*
            自動航行から自由操縦へ、そのまま移れるようにする。
            出発地点へは戻さず、いまいる場所から続きを飛ぶ。
          */}
          {view === "planet" || view === "map" ? (
            <button
              type="button"
              onClick={() => startFlight(true)}
              className="pointer-events-auto flex min-h-[46px] items-center gap-2 rounded-full border-2 border-quantum/50 bg-quantum/10 px-5 font-display text-[11px] font-bold tracking-[0.14em] text-quantum backdrop-blur-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-quantum/20"
            >
              {t(ui.takeControls, locale).toUpperCase()}
            </button>
          ) : null}

          {view === "planet" ? (
            <button
              type="button"
              onClick={selectNextPlanet}
              className="pointer-events-auto flex min-h-[46px] items-center gap-2 rounded-full bg-starlight px-6 font-display text-[11px] font-bold tracking-[0.14em] text-space transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.04]"
            >
              {t(ui.nextPlanet, locale).toUpperCase()}
              <span aria-hidden="true">→</span>
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {isTraveling ? (
            <button
              type="button"
              onClick={skip}
              className="pointer-events-auto flex min-h-[44px] items-center rounded-full border border-quantum/40 bg-space/70 px-4 font-display text-[11px] tracking-[0.16em] text-quantum backdrop-blur-md"
            >
              {t(ui.skip, locale).toUpperCase()}
            </button>
          ) : null}

          <Link
            href={localeHref("/profile", locale)}
            className="pointer-events-auto flex min-h-[44px] items-center rounded-full border border-white/15 bg-space/70 px-4 font-display text-[11px] tracking-[0.16em] text-lunar backdrop-blur-md transition-colors hover:border-white/40 hover:text-starlight"
          >
            {t(ui.quickProfile, locale).toUpperCase()}
          </Link>
        </div>
      </div>
    </>
  );
}
