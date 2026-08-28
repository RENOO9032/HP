"use client";

import { useEffect, useRef } from "react";
import { useJourney } from "@/components/journey/JourneyProvider";
import {
  discoveries,
  founderLog,
  fragmentReward,
} from "@/content/discoveries";
import { phenomena, type PhenomenonId } from "@/content/phenomena";
import { ui } from "@/content/ui";
import { t } from "@/lib/i18n";
import type { LocalizedText } from "@/types/content";

type DialogContent = {
  title: LocalizedText;
  body: LocalizedText;
  color: string;
};

function resolve(id: string): DialogContent | null {
  if (id === founderLog.id) {
    return { title: founderLog.title, body: founderLog.body, color: "#FBBF24" };
  }
  if (id === fragmentReward.id) {
    return {
      title: fragmentReward.title,
      body: fragmentReward.body,
      color: "#67E8F9",
    };
  }
  const phenomenon = phenomena[id as PhenomenonId];
  if (phenomenon) {
    return {
      title: phenomenon.title,
      body: phenomenon.body,
      color: phenomenon.color,
    };
  }
  const item = discoveries.find((entry) => entry.id === id);
  if (!item?.title || !item.body) return null;
  return { title: item.title, body: item.body, color: item.color };
}

/**
 * 発見物のメッセージ。
 * 探査機のFounder Log（要件 FR-14）と、宇宙で見つけたものを同じ見た目で扱う。
 */
export function DiscoveryDialog() {
  const { discovery, closeDiscovery, locale } = useJourney();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!discovery) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        closeDiscovery();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [discovery, closeDiscovery]);

  if (!discovery) return null;
  const content = resolve(discovery);
  if (!content) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center px-6">
      <button
        type="button"
        aria-label={t(ui.close, locale)}
        onClick={closeDiscovery}
        className="absolute inset-0 cursor-default bg-space/75 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="discovery-title"
        className="animate-drift-in relative w-full max-w-md rounded-3xl border-2 bg-space/95 p-6 shadow-2xl sm:p-7"
        style={{
          borderColor: `${content.color}66`,
          boxShadow: `0 24px 70px -30px ${content.color}`,
        }}
      >
        <span
          aria-hidden="true"
          className="mb-4 flex h-10 w-10 items-center justify-center rounded-full text-lg"
          style={{
            background: `${content.color}22`,
            border: `1.5px solid ${content.color}88`,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path
              d="M9 1.6l1.9 4.4 4.7.4-3.6 3.1 1.1 4.6L9 11.7l-4.1 2.4 1.1-4.6L2.4 6.4l4.7-.4z"
              fill={content.color}
            />
          </svg>
        </span>

        <h2
          id="discovery-title"
          className="font-display text-lg font-bold tracking-[0.1em]"
          style={{ color: content.color }}
        >
          {t(content.title, locale)}
        </h2>

        <div className="mt-3 space-y-3">
          {t(content.body, locale)
            .split("\n\n")
            .map((paragraph, index) => (
              <p key={index} className="text-sm leading-7 text-starlight/85">
                {paragraph}
              </p>
            ))}
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={closeDiscovery}
          className="mt-6 min-h-[46px] rounded-full border-2 border-white/20 px-6 font-display text-[11px] font-semibold tracking-[0.14em] text-starlight transition-colors hover:bg-white/5"
        >
          {t(ui.close, locale).toUpperCase()}
        </button>
      </div>
    </div>
  );
}
