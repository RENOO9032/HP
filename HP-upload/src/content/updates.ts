import type { LocalizedText } from "@/types/content";

/**
 * 彗星が運んでくる「新着」。
 *
 * ここに書き足すと、彗星に近づいたときに読めるようになる。
 * 空のままなら、彗星は「まだ知らせはありません」とだけ言う。
 *
 * ▼ 書いてよいもの
 * 実際に起きたこと・公開してよいことだけ。
 * 予定や見込みを、起きたことのように書かない。
 */
export type Update = {
  id: string;
  /** 例: "2026-08" */
  date: string;
  text: LocalizedText;
};

export const updates: Update[] = [];
