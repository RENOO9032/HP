import type { LocalizedText } from "@/types/content";
import type { Vec3 } from "@/lib/scene";

/**
 * 宇宙船を改造できるお店。
 *
 * 見た目を変えるだけで、性能は一切変わらない。
 * 「自分の機体になった」と思えることだけが目的なので、
 * 速くなる・強くなるといった要素は入れない。
 */

export type ShipDecoration = "none" | "antenna" | "ribbon" | "horn" | "star";
/** 翼の形 */
export type ShipWings = "panel" | "delta" | "ring" | "none";
/** 航跡の出方 */
export type ShipTrail = "line" | "wide" | "none";
/** 船体の模様 */
export type ShipPattern = "plain" | "stripe" | "dot";

export type ColorOption = {
  id: string;
  value: string;
  label: LocalizedText;
};

/** 船体の色 */
export const hullColors: ColorOption[] = [
  { id: "silver", value: "#D8DEE9", label: { ja: "しろがね", en: "Silver" } },
  { id: "sky", value: "#7DD3FC", label: { ja: "そら", en: "Sky" } },
  { id: "peach", value: "#F9A8D4", label: { ja: "もも", en: "Peach" } },
  { id: "grass", value: "#86EFAC", label: { ja: "わかくさ", en: "Grass" } },
  { id: "amber", value: "#FCD34D", label: { ja: "やまぶき", en: "Amber" } },
  { id: "wisteria", value: "#C4B5FD", label: { ja: "ふじ", en: "Wisteria" } },
  { id: "charcoal", value: "#475569", label: { ja: "すみ", en: "Charcoal" } },
  { id: "cream", value: "#FDE68A", label: { ja: "クリーム", en: "Cream" } },
  { id: "coral", value: "#FCA5A5", label: { ja: "さんご", en: "Coral" } },
  { id: "moss", value: "#A3E635", label: { ja: "こけ", en: "Moss" } },
];

/** リングと推進光の色。航跡もこの色になる */
export const accentColors: ColorOption[] = [
  { id: "cyan", value: "#22D3EE", label: { ja: "シアン", en: "Cyan" } },
  { id: "rose", value: "#FB7185", label: { ja: "こうばい", en: "Rose" } },
  { id: "gold", value: "#FBBF24", label: { ja: "きん", en: "Gold" } },
  { id: "mint", value: "#34D399", label: { ja: "みどり", en: "Mint" } },
  { id: "violet", value: "#A78BFA", label: { ja: "すみれ", en: "Violet" } },
  { id: "white", value: "#F8FAFC", label: { ja: "しろ", en: "White" } },
  { id: "orange", value: "#FB923C", label: { ja: "だいだい", en: "Orange" } },
  { id: "lime", value: "#A3E635", label: { ja: "きみどり", en: "Lime" } },
];

export const decorations: {
  id: ShipDecoration;
  label: LocalizedText;
}[] = [
  { id: "none", label: { ja: "なし", en: "None" } },
  { id: "antenna", label: { ja: "アンテナ", en: "Antenna" } },
  { id: "ribbon", label: { ja: "リボン", en: "Ribbon" } },
  { id: "horn", label: { ja: "つの", en: "Horn" } },
  { id: "star", label: { ja: "ほし", en: "Star" } },
];

export const wingOptions: { id: ShipWings; label: LocalizedText }[] = [
  { id: "panel", label: { ja: "パネル", en: "Panels" } },
  { id: "delta", label: { ja: "デルタ", en: "Delta" } },
  { id: "ring", label: { ja: "リング", en: "Ring" } },
  { id: "none", label: { ja: "なし", en: "None" } },
];

export const trailOptions: { id: ShipTrail; label: LocalizedText }[] = [
  { id: "line", label: { ja: "ほそい", en: "Thin" } },
  { id: "wide", label: { ja: "ふとい", en: "Wide" } },
  { id: "none", label: { ja: "なし", en: "None" } },
];

export const patternOptions: { id: ShipPattern; label: LocalizedText }[] = [
  { id: "plain", label: { ja: "むじ", en: "Plain" } },
  { id: "stripe", label: { ja: "しま", en: "Stripe" } },
  { id: "dot", label: { ja: "みずたま", en: "Dots" } },
];

export type ShipStyle = {
  hull: string;
  accent: string;
  decoration: ShipDecoration;
  wings: ShipWings;
  trail: ShipTrail;
  pattern: ShipPattern;
};

export const defaultShipStyle: ShipStyle = {
  hull: "#D8DEE9",
  accent: "#22D3EE",
  decoration: "none",
  wings: "panel",
  trail: "line",
  pattern: "plain",
};

export const SHIP_STYLE_STORAGE_KEY = "rentaro-universe:ship";

/** お店のある場所。出発地点のすぐ近くに置き、早い段階で見つかるようにする */
export const shopPosition: Vec3 = [28, -8, 30];

export const shopCopy = {
  sign: { ja: "ドック", en: "Dock" },
  title: { ja: "宇宙船ドック", en: "Ship Dock" },
  lead: {
    ja: "見た目を変えられます。性能は変わりません。そこは正直に言っておきます。",
    en: "You can change how it looks. Performance stays exactly the same. Being upfront about that.",
  },
  hull: { ja: "船体", en: "Hull" },
  accent: { ja: "ライト", en: "Lights" },
  decoration: { ja: "かざり", en: "Trim" },
  wings: { ja: "つばさ", en: "Wings" },
  trail: { ja: "航跡", en: "Trail" },
  pattern: { ja: "もよう", en: "Pattern" },
  reset: { ja: "元に戻す", en: "Reset" },
  done: { ja: "できあがり", en: "Done" },
  free: { ja: "ぜんぶ無料です", en: "Everything is free" },
} satisfies Record<string, LocalizedText>;
