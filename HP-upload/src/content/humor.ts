import type { LocalizedText } from "@/types/content";

/**
 * 冗談の置き場所。
 *
 * プロフィール本文（planets.ts / profile.ts）は研究者・投資家・製薬企業が読むので、
 * ふざけた表現を混ぜない。笑いはこのファイルと discoveries.ts の
 * 「宇宙の風景」の側だけに置く。
 *
 * 狙っているのは、乾いていて、あたたかい笑い。
 * 奇をてらったネタや内輪ノリは入れない。
 */

/**
 * 同じ惑星を何度も触ったときの返事。
 * 1回目は惑星ごとの本来のメッセージ（planets.ts の touch）。
 * 2回目以降はここから、触った回数に応じて選ばれる。
 */
export const repeatedTouch: { at: number; text: LocalizedText }[] = [
  {
    at: 2,
    text: {
      ja: "もう一度どうぞ。何度でも反応します。",
      en: "Go ahead, again. It never gets tired.",
    },
  },
  {
    at: 3,
    text: {
      ja: "まだ触りますか。",
      en: "Still poking, then.",
    },
  },
  {
    at: 5,
    text: {
      ja: "気に入ってもらえたようで、うれしいです。",
      en: "Glad this one's a favourite.",
    },
  },
  {
    at: 7,
    text: {
      ja: "そろそろ右の本文も読んでみませんか。そっちが本編です。",
      en: "The text on the right is the actual point, you know.",
    },
  },
  {
    at: 10,
    text: {
      ja: "この惑星、たぶんもう十分に観測されました。",
      en: "This planet has been thoroughly observed by now.",
    },
  },
  {
    at: 14,
    text: {
      ja: "……",
      en: "…",
    },
  },
  {
    at: 20,
    text: {
      ja: "粘り強いですね。研究に向いていると思います。",
      en: "That is real persistence. You would do fine in research.",
    },
  },
  {
    at: 30,
    text: {
      ja: "わかりました。あなたの勝ちです。",
      en: "All right. You win.",
    },
  },
];

export function touchResponse(count: number): LocalizedText | null {
  let match: LocalizedText | null = null;
  for (const entry of repeatedTouch) {
    if (count >= entry.at) match = entry.text;
  }
  return match;
}

/** 宇宙の端まで飛んでいったときに出る */
export const boundaryMessages: LocalizedText[] = [
  {
    ja: "ここから先には、本当に何もありません。",
    en: "There is genuinely nothing further out.",
  },
  {
    ja: "確認しましたね。何もないままです。",
    en: "You checked. Still nothing.",
  },
  {
    ja: "戻りましょう。惑星の方が面白いです。",
    en: "Come back. The planets are more interesting.",
  },
];

/** しばらく動かずにいると出る */
export const idleMessages: LocalizedText[] = [
  {
    ja: "休憩ですか。どうぞごゆっくり。",
    en: "Taking a break? Please, go ahead.",
  },
  {
    ja: "宇宙は逃げないので、急がなくて大丈夫です。",
    en: "Space is not going anywhere. No rush.",
  },
];
