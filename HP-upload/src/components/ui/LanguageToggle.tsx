"use client";

import { useJourney } from "@/components/journey/JourneyProvider";
import { ui } from "@/content/ui";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/content";

const options: { value: Locale; label: string }[] = [
  { value: "ja", label: "JP" },
  { value: "en", label: "EN" },
];

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { locale, setLocale } = useJourney();

  return (
    <div
      className={`pointer-events-auto flex items-center gap-0.5 rounded-full border border-white/15 bg-space/70 p-0.5 backdrop-blur-md ${className}`}
      role="group"
      aria-label={t(ui.language, locale)}
    >
      {options.map((option) => {
        const selected = locale === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLocale(option.value)}
            aria-pressed={selected}
            className={`min-h-[44px] min-w-[44px] rounded-full px-3 font-display text-xs tracking-[0.14em] transition-colors ${
              selected
                ? "bg-starlight text-space"
                : "text-lunar hover:text-starlight"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
