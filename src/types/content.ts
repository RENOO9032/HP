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
  href: string;
  /** URL が未確定のものは false にしておき、UI から自動的に隠す */
  published: boolean;
};

export type ProfileSection = {
  id: string;
  heading: LocalizedText;
  paragraphs: LocalizedText[];
  bullets?: LocalizedText[];
};
