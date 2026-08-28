"use client";

import { ui } from "@/content/ui";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/content";

/**
 * 要件 §6 Planet 04 のインタラクション案。
 * T1 が短くなる様子を「概念」として示すだけで、実測値ではないことを必ず明記する。
 */
export function ObserveVisualization({
  locale,
  observing,
  onToggle,
}: {
  locale: Locale;
  observing: boolean;
  onToggle: () => void;
}) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div className="mt-6 rounded-xl border border-quantum/25 bg-quantum/5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-[10px] tracking-[0.28em] text-quantum uppercase">
          T1 Relaxometry
        </p>
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={observing}
          className={`min-h-[44px] rounded-full px-5 font-display text-xs tracking-[0.16em] transition-colors ${
            observing
              ? "bg-quantum text-space"
              : "border border-quantum/50 text-quantum hover:bg-quantum/10"
          }`}
        >
          {t(observing ? ui.observeStop : ui.observe, locale)}
        </button>
      </div>

      <svg
        viewBox="0 0 320 120"
        className="mt-4 w-full"
        role="img"
        aria-label={t(ui.observeHint, locale)}
      >
        <line
          x1="24"
          y1="100"
          x2="308"
          y2="100"
          stroke="#94A3B8"
          strokeWidth="1"
          opacity="0.35"
        />
        <line
          x1="24"
          y1="12"
          x2="24"
          y2="100"
          stroke="#94A3B8"
          strokeWidth="1"
          opacity="0.35"
        />
        <text x="8" y="16" fill="#94A3B8" fontSize="9">
          I
        </text>
        <text x="296" y="114" fill="#94A3B8" fontSize="9">
          t
        </text>

        {/* 基準となる緩和曲線 */}
        <path
          d="M24 20 C 110 24, 170 74, 308 96"
          fill="none"
          stroke="#94A3B8"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          opacity="0.55"
        />
        {/* ROSが多い状況を想定した、短くなった緩和曲線 */}
        <path
          d="M24 20 C 60 26, 88 82, 308 98"
          fill="none"
          stroke="#22D3EE"
          strokeWidth="2"
          opacity={observing ? 1 : 0.18}
          style={{
            transition: reducedMotion ? "none" : "opacity 500ms ease",
          }}
        />
        <g opacity={observing ? 1 : 0.25}>
          <circle cx="24" cy="20" r="3" fill="#67E8F9" />
          <text x="120" y="42" fill="#22D3EE" fontSize="9">
            T1 ↓
          </text>
        </g>
      </svg>

      <p className="mt-2 text-[11px] leading-5 text-lunar">
        {t(ui.observeHint, locale)}
      </p>
      {/* 実測値と誤認させないための必須表示 */}
      <p className="mt-2 font-display text-[10px] tracking-[0.14em] text-solar/90">
        {t(ui.conceptualVisualization, locale)}
      </p>
    </div>
  );
}
