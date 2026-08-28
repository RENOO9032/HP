"use client";

import Link from "next/link";
import { useJourney } from "@/components/journey/JourneyProvider";
import { ui } from "@/content/ui";
import { localeHref, t } from "@/lib/i18n";

/** 要件 FR-11: WebGL非対応環境では自動的に Quick Profile へ案内する */
export function WebGLFallback() {
  const { locale } = useJourney();

  return (
    <div
      role="status"
      className="fixed inset-x-0 bottom-0 z-40 px-4 pb-20 sm:px-6"
    >
      <div className="mx-auto max-w-xl rounded-2xl border border-solar/30 bg-space/95 p-5 backdrop-blur-xl">
        <h2 className="font-display text-[10px] tracking-[0.28em] text-solar uppercase">
          {t(ui.webglTitle, locale)}
        </h2>
        <p className="mt-3 text-[13px] leading-6 text-lunar">
          {t(ui.webglBody, locale)}
        </p>
        <Link
          href={localeHref("/profile", locale)}
          className="mt-4 inline-flex min-h-[48px] items-center rounded-full bg-starlight px-6 font-display text-xs tracking-[0.16em] text-space"
        >
          {t(ui.goToProfile, locale).toUpperCase()}
        </Link>
      </div>
    </div>
  );
}
