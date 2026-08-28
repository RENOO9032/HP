"use client";

import { useJourney } from "@/components/journey/JourneyProvider";
import { FRAGMENT_TOTAL, fragments } from "@/content/discoveries";
import { ui } from "@/content/ui";
import { t } from "@/lib/i18n";

/**
 * 集めた星のかけらの数。
 * 「7つあるらしい」と分かった瞬間に、宇宙を見る目が変わる。
 */
export function CollectionHUD({ visible }: { visible: boolean }) {
  const { collected, locale } = useJourney();
  // collected には発見物のIDも入るので、かけらだけを数える
  const count = collected.filter((id) =>
    fragments.some((fragment) => fragment.id === id),
  ).length;
  const complete = count >= FRAGMENT_TOTAL;

  if (!visible) return null;

  return (
    // 上部バー・操縦をやめるボタンの下に置く
    <div className="pointer-events-none fixed top-[126px] right-4 z-30 sm:right-6">
      <div
        className="flex items-center gap-2 rounded-full border-2 px-3 py-1.5 backdrop-blur-md transition-colors"
        style={{
          borderColor: complete ? "#FBBF24" : "rgba(255,255,255,0.14)",
          background: complete ? "rgba(251,191,36,0.12)" : "rgba(2,4,10,0.62)",
        }}
        title={t(ui.fragments, locale)}
      >
        <svg width="13" height="13" viewBox="0 0 18 18" aria-hidden="true">
          <path
            d="M9 1.6l1.9 4.4 4.7.4-3.6 3.1 1.1 4.6L9 11.7l-4.1 2.4 1.1-4.6L2.4 6.4l4.7-.4z"
            fill={complete ? "#FBBF24" : count > 0 ? "#67E8F9" : "#475569"}
          />
        </svg>
        <span
          className="font-display text-[11px] font-bold tracking-[0.14em]"
          style={{ color: complete ? "#FBBF24" : "#E2E8F0" }}
        >
          {count} / {FRAGMENT_TOTAL}
        </span>
        <span className="sr-only">{t(ui.fragments, locale)}</span>
      </div>
    </div>
  );
}
