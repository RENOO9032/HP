"use client";

import { useEffect } from "react";
import { useJourney } from "@/components/journey/JourneyProvider";
import { ui } from "@/content/ui";
import { spaceAudio } from "@/lib/audio";
import { t } from "@/lib/i18n";

/**
 * 要件 FR-13 / §12.4: 音声は初期状態OFF。ユーザーが押したときだけ再生する。
 * 実際の合成は src/lib/audio.ts。長調の和音とベルだけで作っている。
 */
export function SoundToggle({ className = "" }: { className?: string }) {
  const { soundEnabled, toggleSound, locale } = useJourney();

  useEffect(() => {
    if (soundEnabled) spaceAudio.enable();
    else spaceAudio.disable();
  }, [soundEnabled]);

  useEffect(() => {
    return () => spaceAudio.disable();
  }, []);

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-pressed={soundEnabled}
      className={`pointer-events-auto flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border-2 px-3 backdrop-blur-md transition-colors ${
        soundEnabled
          ? "border-quantum/60 bg-quantum/10 text-quantum"
          : "border-white/15 bg-space/70 text-lunar hover:text-starlight"
      } ${className}`}
      title={t(soundEnabled ? ui.soundOn : ui.soundOff, locale)}
    >
      <span className="sr-only">
        {t(soundEnabled ? ui.soundOn : ui.soundOff, locale)}
      </span>
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M2.8 6.1h2.1L8 3.4v9.2L4.9 9.9H2.8z"
          fill="currentColor"
          opacity={soundEnabled ? 1 : 0.6}
        />
        {soundEnabled ? (
          <>
            <path
              d="M10.4 5.8a3.2 3.2 0 0 1 0 4.4"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M12.3 4a5.8 5.8 0 0 1 0 8"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </>
        ) : (
          <path
            d="m10.6 6.2 3.2 3.6M13.8 6.2l-3.2 3.6"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        )}
      </svg>
    </button>
  );
}
