"use client";

import { useEffect, useRef } from "react";
import { useJourney } from "@/components/journey/JourneyProvider";
import { villagers } from "@/content/villagers";
import { ui } from "@/content/ui";
import { t } from "@/lib/i18n";

/**
 * 住民図鑑。
 *
 * 会ったことのある人だけが載る。まだ会っていない人は伏せておく。
 * 「まだ誰かいるらしい」と分かるほうが、街を回る理由になる。
 */
export function VillagerBook({
  open,
  greeted,
  onClose,
}: {
  open: boolean;
  /** すでに話しかけた住民のID */
  greeted: string[];
  onClose: () => void;
}) {
  const { locale } = useJourney();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    // preventScroll を付けないと、下にあるボタンへスクロールしてしまう
    closeRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open, onClose]);

  if (!open) return null;

  const met = villagers.filter((villager) => greeted.includes(villager.id));
  // 会った人を先に、まだの人をあとにまとめる。並び順が進み具合になる
  const ordered = [
    ...met,
    ...villagers.filter((villager) => !greeted.includes(villager.id)),
  ];
  const complete = met.length === villagers.length;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center px-4 pb-6 sm:items-center sm:pb-0">
      <button
        type="button"
        aria-label={t(ui.close, locale)}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-space/75 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-title"
        className="animate-drift-in scroll-thin relative max-h-[86svh] w-full max-w-lg overflow-y-auto rounded-3xl border-2 border-white/15 bg-[#FDFBF3] p-5 shadow-2xl sm:p-7"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h2
            id="book-title"
            className="font-display text-lg font-bold tracking-[0.08em] text-[#2A2A28]"
          >
            {t(ui.villagerBook, locale)}
          </h2>
          <span className="font-display text-[11px] font-bold text-[#6B6B66]">
            {met.length} / {villagers.length}
          </span>
        </div>

        <p className="mt-1 text-[12px] leading-6 text-[#6B6B66]">
          {complete
            ? t(ui.allMet, locale)
            : t(ui.villagerBookLead, locale)}
        </p>

        <ul className="mt-5 space-y-3">
          {ordered.map((villager) => {
            const known = greeted.includes(villager.id);
            return (
              <li
                key={villager.id}
                className="rounded-2xl border-2 px-4 py-3"
                style={{
                  borderColor: known
                    ? `${villager.body}66`
                    : "rgba(42,42,40,0.12)",
                  background: known ? `${villager.body}14` : "transparent",
                }}
              >
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-full"
                    style={{
                      background: known ? villager.body : "rgba(42,42,40,0.18)",
                    }}
                  />
                  <span className="font-display text-[13px] font-bold text-[#2A2A28]">
                    {known ? t(villager.name, locale) : "？？？"}
                  </span>
                </div>
                <p className="mt-1.5 text-[12px] leading-6 text-[#5B5B55]">
                  {known
                    ? t(villager.description, locale)
                    : t(ui.villagerUnknown, locale)}
                </p>
              </li>
            );
          })}
        </ul>

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="mt-6 min-h-[48px] w-full rounded-full bg-[#2A2A28] px-7 font-display text-xs font-bold tracking-[0.14em] text-[#FDFBF3] transition-transform duration-200 hover:scale-[1.02]"
        >
          {t(ui.close, locale)}
        </button>
      </div>
    </div>
  );
}
