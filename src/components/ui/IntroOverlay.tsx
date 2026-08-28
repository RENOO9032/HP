"use client";

import Link from "next/link";
import { useJourney } from "@/components/journey/JourneyProvider";
import { profile } from "@/content/profile";
import { ui } from "@/content/ui";
import { localeHref, t } from "@/lib/i18n";

/**
 * 要件 §7.1: オープニング画面。
 * 3Dの読み込みを待たずに表示できるよう、純粋なHTML/CSSだけで構成する。
 */
export function IntroOverlay({ visible }: { visible: boolean }) {
  const { locale, launch, startFlight } = useJourney();

  return (
    <section
      aria-label={profile.name}
      className={`pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-6 transition-opacity duration-500 ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!visible}
      // 非表示のときはフォーカスも入らないようにする
      inert={!visible}
    >
      {/* 文字の背後だけをわずかに沈めて、遠くの惑星と重なっても読めるようにする */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 h-[680px] w-[1180px] max-w-[150vw] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(1,2,6,0.94)_0%,rgba(1,2,6,0.82)_38%,rgba(1,2,6,0.45)_62%,transparent_80%)]"
      />

      <div className="pointer-events-auto relative w-full max-w-2xl text-center">
        <p className="animate-drift-in font-display text-[11px] tracking-[0.42em] text-quantum uppercase">
          {t(profile.coreMessage, "en")}
        </p>

        <h1
          className="animate-drift-in mt-5 font-display text-5xl leading-[1.02] font-bold tracking-[0.04em] sm:text-7xl"
          style={{ animationDelay: "80ms" }}
        >
          {profile.name}
        </h1>

        <p
          className="animate-drift-in mt-4 font-display text-sm tracking-[0.18em] text-lunar sm:text-base"
          style={{ animationDelay: "160ms" }}
        >
          {profile.tagline}
        </p>

        <p
          className="animate-drift-in mx-auto mt-7 max-w-xl text-balance text-sm leading-7 text-lunar sm:text-[15px]"
          style={{ animationDelay: "240ms" }}
        >
          {t(profile.intro, locale)}
        </p>

        <div
          className="animate-drift-in mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center"
          style={{ animationDelay: "320ms" }}
        >
          <button
            type="button"
            onClick={() => startFlight(false)}
            className="group relative flex min-h-[56px] items-center justify-center gap-3 rounded-full bg-starlight px-9 font-display text-sm font-bold tracking-[0.14em] text-space shadow-[0_12px_40px_-12px_rgba(34,211,238,0.9)] transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.04] active:scale-[0.98]"
          >
            <span>{t(ui.freeFlight, locale).toUpperCase()}</span>
            <span aria-hidden="true" className="text-space/50">
              →
            </span>
          </button>

          <button
            type="button"
            onClick={launch}
            className="flex min-h-[56px] items-center justify-center rounded-full border-2 border-white/25 px-8 font-display text-sm font-semibold tracking-[0.14em] text-starlight transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-quantum hover:bg-quantum/10"
          >
            {t(ui.guidedJourney, locale).toUpperCase()}
          </button>

          <Link
            href={localeHref("/profile", locale)}
            className="flex min-h-[56px] items-center justify-center rounded-full px-6 font-display text-sm font-semibold tracking-[0.14em] text-lunar transition-colors hover:text-starlight"
          >
            {t(ui.quickProfile, locale).toUpperCase()}
          </Link>
        </div>

        <p
          className="animate-drift-in mt-6 font-display text-[11px] tracking-[0.2em] text-lunar/60"
          style={{ animationDelay: "400ms" }}
        >
          {t(ui.freeFlightSub, locale)} / {t(ui.guidedJourneySub, locale)} /{" "}
          {t(ui.quickProfileSub, locale)}
        </p>
      </div>
    </section>
  );
}
