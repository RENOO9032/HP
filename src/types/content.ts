/**
 * 要件定義書 §9 コンテンツ管理要件に対応する型定義。
 * 本文はすべて src/content 以下に分離し、コードから独立して更新できるようにする。
 */

export type PlanetId =
  | "origin"
  | "medicine"
  | "fracture"
  | "quantum"
  | "venture"
  | "horizon";

export type Locale = "ja" | "en";

export type LocalizedText = {
  ja: string;
  en: string;
};

export type LocalizedList = {
  ja: string[];
  en: string[];
};

export type ContentLink = {
  label: LocalizedText;
  href: string;
};

export type PlanetContent = {
  id: PlanetId;
  /** 星系マップ上の表示順（推奨閲覧順） */
  order: number;
  /** 英語名。表示は常に大文字 */
  name: string;
  /** 日本語テーマ / English theme */
  theme: LocalizedText;
  /** 星系マップのホバー時に出す1行説明 */
  tagline: LocalizedText;
  /** 惑星詳細の冒頭に置く短いメッセージ */
  message: LocalizedText;
  /** 2〜3行の要約 */
  summary: LocalizedText;
  /** 本文段落 */
  body: LocalizedText[];
  /** 箇条書きの補足事実 */
  facts: LocalizedText[];
  /** 滞在中に惑星へ触れたとき返ってくる一言（ミニイベント） */
  touch: LocalizedText;
  /** ブランドカラー（要件定義書 §4.4） */
  accentColor: string;
  links?: ContentLink[];
};

export type TimelineEntry = {
  id: string;
  /** 年月が未確定の項目は null。確定後にここへ入れる */
  period: LocalizedText | null;
  title: LocalizedText;
  detail: LocalizedText;
};

export type SocialLink = {
  id: string;
  label: string;
  /** 表示用のハンドル。未確定のあいだは省略する */
  handle?: string;
  href: string;
  /** そのアカウントで何を書くのかの説明。URLが未確定でも先に書ける */
  purpose: LocalizedText;
  /** URL が未確定のものは false にしておく（リンクにはせず「準備中」と表示する） */
  published: boolean;
};

/** 「項目: 説明」の形で短く並べる補足。用語解説や事実の一覧に使う */
export type ProfileHighlight = {
  label: LocalizedText;
  detail: LocalizedText;
};

export type ProfileSection = {
  id: string;
  heading: LocalizedText;
  /** 見出しの直下に置く1行の要約。急いで読む相手はここだけで筋がわかる */
  lead?: LocalizedText;
  paragraphs: LocalizedText[];
  bullets?: LocalizedText[];
  highlights?: ProfileHighlight[];
  /** 断定を避けるための注記（研究計画である、構想段階である など） */
  note?: LocalizedText;
  /** 見出しに添える色。要件 §4.4 のパレットから選ぶ */
  accentColor?: string;
};
