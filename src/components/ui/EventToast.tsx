"use client";

export type ToastTone = "fragment" | "event";

export type ToastMessage = {
  /** 同じ内容でも再表示できるよう、発生ごとに変わるキー */
  key: number;
  text: string;
  tone: ToastTone;
};

const TONE_COLOR: Record<ToastTone, string> = {
  fragment: "#67E8F9",
  event: "#FBBF24",
};

/** 画面上部に短く出る通知。宇宙で何かが起きたことを伝える */
export function EventToast({ message }: { message: ToastMessage | null }) {
  if (!message) return null;

  const color = TONE_COLOR[message.tone];

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[124px] z-30 flex justify-center px-4">
      <div
        key={message.key}
        role="status"
        className="animate-drift-in flex items-center gap-2 rounded-full border-2 px-4 py-2 backdrop-blur-md"
        style={{
          borderColor: `${color}88`,
          background: "rgba(2,4,10,0.82)",
          boxShadow: `0 12px 40px -18px ${color}`,
        }}
      >
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ background: color }}
        />
        <span
          className="font-display text-[11px] font-semibold tracking-[0.14em]"
          style={{ color }}
        >
          {message.text}
        </span>
      </div>
    </div>
  );
}
