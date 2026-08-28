"use client";

import { useHover } from "@/components/journey/HoverProvider";
import { useJourney } from "@/components/journey/JourneyProvider";
import { planets } from "@/content/planets";
import { rides } from "@/content/rides";
import { ui } from "@/content/ui";
import { t } from "@/lib/i18n";

/**
 * 要件 §7.2: 星系マップ。
 * 3D惑星はクリックできるが、情報をCanvasに閉じ込めないため、
 * 番号・英語名・日本語テーマ・1行説明はすべてHTMLのカードとして提供する。
 * これによりキーボード操作とスクリーンリーダーにも対応する（FR-03 / §11.2）。
 */
export function StarMap({ visible }: { visible: boolean }) {
  const { locale, visited, selectPlanet, activePlanet, board } = useJourney();
  const { hovered, setHovered } = useHover();

  return (
    <section
      aria-label={t(ui.starMap, locale)}
      inert={!visible}
      aria-hidden={!visible}
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-20 transition-opacity duration-500 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        id="star-map-panel"
        className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6 sm:pb-28"
      >
        <div className="pointer-events-auto mb-4 max-w-xl rounded-2xl bg-space/75 px-4 py-3 backdrop-blur-md">
          <h2 className="font-display text-xs font-bold tracking-[0.36em] text-quantum uppercase">
            {t(ui.starMap, locale)}
          </h2>
          <p className="mt-2 text-xs leading-6 text-lunar sm:text-sm">
            {t(ui.starMapLead, locale)}
          </p>
          <p className="mt-1.5 text-[11px] text-quantum/80">
            {t(ui.hintExplore, locale)}
          </p>
        </div>

        <ul className="pointer-events-auto -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
          {planets.map((planet) => {
            const isVisited = visited.includes(planet.id);
            const isActive = activePlanet === planet.id;
            const isHovered = hovered === planet.id;
            return (
              <li
                key={planet.id}
                className="w-[212px] shrink-0 snap-start sm:w-auto"
              >
                <button
                  type="button"
                  onClick={() => selectPlanet(planet.id)}
                  onMouseEnter={() => setHovered(planet.id)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(planet.id)}
                  onBlur={() => setHovered(null)}
                  aria-current={isActive ? "true" : undefined}
                  className={`group h-full w-full rounded-2xl border-2 p-3.5 text-left backdrop-blur-md transition-all duration-200 ease-out ${
                    isHovered || isActive
                      ? "-translate-y-1 bg-white/10"
                      : "bg-space/60"
                  }`}
                  style={{
                    borderColor:
                      isHovered || isActive
                        ? planet.accentColor
                        : "rgba(255,255,255,0.12)",
                    boxShadow:
                      isHovered || isActive
                        ? `0 10px 30px -12px ${planet.accentColor}`
                        : undefined,
                  }}
                >
                  <span className="flex items-center justify-between">
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-full font-display text-[11px] font-bold"
                      style={{
                        background: `${planet.accentColor}22`,
                        color: planet.accentColor,
                        border: `1.5px solid ${planet.accentColor}88`,
                      }}
                    >
                      {String(planet.order).padStart(2, "0")}
                    </span>
                    {isVisited ? (
                      <span
                        className="flex items-center gap-1 font-display text-[9px] tracking-[0.16em] text-lunar"
                        title={t(ui.visited, locale)}
                      >
                        <svg
                          width="10"
                          height="10"
                          viewBox="0 0 10 10"
                          aria-hidden="true"
                        >
                          <path
                            d="M1.6 5.2 3.9 7.5 8.4 2.6"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span className="sr-only sm:not-sr-only">
                          {t(ui.visited, locale)}
                        </span>
                      </span>
                    ) : null}
                  </span>

                  <span className="mt-3 block font-display text-base font-bold tracking-[0.08em] text-starlight">
                    {planet.name}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-lunar">
                    {t(planet.theme, locale)}
                  </span>
                  <span
                    className={`mt-2 block text-[11px] leading-5 transition-colors ${
                      isHovered || isActive
                        ? "text-starlight/80"
                        : "text-lunar/60"
                    }`}
                  >
                    {t(planet.tagline, locale)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/*
          アトラクションは自動航行の対象ではないので、ここから直接乗せる。
          惑星のカードと違って「訪問済み」も付かない。何も進まないため。
        */}
        <div className="pointer-events-auto mt-5">
          {/* 背後は惑星だらけなので、見出しにも下地を敷かないと読めない */}
          <div className="max-w-xl rounded-2xl bg-space/75 px-4 py-3 backdrop-blur-md">
            <h3 className="font-display text-[10px] font-bold tracking-[0.32em] text-lunar uppercase">
              {t(ui.attractions, locale)}
            </h3>
            <p className="mt-1.5 text-[11px] leading-5 text-lunar/70">
              {t(ui.attractionsLead, locale)}
            </p>
          </div>
          <ul className="-mx-4 mt-3 flex snap-x gap-2.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {rides.map((ride) => (
              <li key={ride.id} className="w-[228px] shrink-0 snap-start">
                <button
                  type="button"
                  onClick={() => board(ride.id)}
                  className="h-full w-full rounded-2xl border-2 bg-space/60 p-3 text-left backdrop-blur-md transition-all duration-200 ease-out hover:-translate-y-1 hover:bg-white/10"
                  style={{ borderColor: `${ride.color}55` }}
                >
                  <span
                    className="block font-display text-[12px] font-bold tracking-[0.1em]"
                    style={{ color: ride.color }}
                  >
                    {t(ride.name, locale)}
                  </span>
                  <span className="mt-1.5 block text-[11px] leading-5 text-lunar/70">
                    {t(ride.description, locale)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
