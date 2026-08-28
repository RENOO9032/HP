"use client";

import { useEffect, useRef, useState } from "react";
import { SLOW_REPLY_MS, villagersById } from "@/content/villagers";
import { ui } from "@/content/ui";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/content";

/**
 * 住人のセリフ。
 *
 * 画面下に出る、明るい吹き出し。3Dの上に重ねるパネル類は暗い色で統一しているが、
 * ここだけは明るくしている。会話は宇宙のさびしさとは別のもので、
 * 画面の中でいちばんあたたかい場所であってほしいため。
 *
 * ラグだけは、返事が出るまで3秒かかる。通信のせいではなく、本人が遅い。
 */
export function VillagerDialog({
  villagerId,
  lineIndex,
  locale,
  onNext,
  onClose,
}: {
  villagerId: string | null;
  lineIndex: number;
  locale: Locale;
  onNext: () => void;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  /** どのセリフまで「返事が出た」かを覚えておく */
  const [revealed, setRevealed] = useState<string | null>(null);

  const villager = villagerId ? villagersById[villagerId] : null;
  const lineKey = `${villagerId}:${lineIndex}`;

  /*
   * ラグの間。セリフが変わるたびに、また3秒待たされる。
   * 待ちの状態は「まだ出ていないセリフかどうか」で判定するので、
   * 効果の中で同期的に状態を変える必要がない。
   */
  useEffect(() => {
    if (!villager?.slowReply) return;
    const timer = window.setTimeout(
      () => setRevealed(lineKey),
      SLOW_REPLY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [villager?.slowReply, lineKey]);

  const waiting = Boolean(villager?.slowReply) && revealed !== lineKey;

  useEffect(() => {
    if (!villagerId) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [villagerId, onClose]);

  if (!villager) return null;

  const line = villager.lines[lineIndex % villager.lines.length];
  const text = waiting ? "……" : t(line, locale);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-20 sm:pb-24">
      <div
        role="dialog"
        aria-modal="false"
        aria-labelledby="villager-name"
        className="animate-drift-in pointer-events-auto relative w-full max-w-xl"
      >
        <div
          id="villager-name"
          className="ml-4 inline-flex items-center gap-2 rounded-t-2xl border-2 border-b-0 px-4 py-1.5 font-display text-xs font-bold"
          style={{
            borderColor: villager.body,
            background: villager.body,
            color: "#0B1220",
          }}
        >
          <span aria-hidden="true">●</span>
          {t(villager.name, locale)}
        </div>

        <div
          className="rounded-3xl border-2 bg-[#FDFBF3] px-5 py-5 shadow-2xl sm:px-7"
          style={{ borderColor: villager.body }}
        >
          {/* どこがポンコツなのかの説明。会話の前に、まずこれを読む */}
          <p className="text-[12px] leading-6 text-[#6B6B66]">
            {t(villager.description, locale)}
          </p>

          <p
            className="mt-3 min-h-[3.5rem] border-t border-[#2A2A28]/10 pt-3 text-[15px] leading-8 text-[#2A2A28]"
            aria-live="polite"
          >
            {text}
          </p>

          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onNext}
              className="flex min-h-[44px] items-center gap-2 rounded-full px-5 font-display text-[11px] font-bold tracking-[0.12em] text-[#0B1220] transition-transform duration-200 hover:scale-105"
              style={{ background: villager.accent }}
            >
              {t(ui.talkMore, locale)}
              <span aria-hidden="true">▶</span>
            </button>

            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-full px-4 font-display text-[11px] font-semibold tracking-[0.12em] text-[#6B6B66] transition-colors hover:text-[#2A2A28]"
            >
              {t(ui.close, locale)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
