import type { DecorStyle } from "@/lib/decorations";
import type { LocalizedText } from "@/types/content";

/**
 * 小さな惑星（装飾天体）に触れたときの反応。
 *
 * 46個ぜんぶに固有の文章を書くと、書く側も読む側も持たない。
 * そこで「初めて触ったときは名前が分かる」「2回目以降は模様に応じた一言」
 * という形にしている。集めると図鑑になる。
 *
 * ▼ ルール
 * ここのテキストも世界観だけ。経歴・研究・実績は書かない。
 */

const PREFIX = [
  "ポ", "ミ", "タ", "フ", "プ", "コ", "マ", "シ",
  "ノ", "チ", "ラ", "ソ", "ク", "ピ", "モ", "テ",
  "ル", "ナ", "ホ", "ユ", "カ", "ト", "ム", "リ",
];

const SUFFIX = ["ロ", "ミ", "ネ", "ワ", "チ", "マ", "ル", "コ", "ノ", "ヤ", "ム", "ポ"];

const PREFIX_EN = [
  "Po", "Mi", "Ta", "Fu", "Pu", "Ko", "Ma", "Shi",
  "No", "Chi", "Ra", "So", "Ku", "Pi", "Mo", "Te",
  "Ru", "Na", "Ho", "Yu", "Ka", "To", "Mu", "Ri",
];

const SUFFIX_EN = ["ro", "mi", "ne", "wa", "chi", "ma", "ru", "ko", "no", "ya", "mu", "po"];

/**
 * 番号から名前を作る。
 * 素数の 7 と 5 でずらしているので、隣どうしが似た名前にならず、
 * 46個の範囲では重複もしない。
 */
export function minorPlanetName(index: number): LocalizedText {
  const p = (index * 7) % PREFIX.length;
  const sfx = (index * 5) % SUFFIX.length;
  return {
    ja: `${PREFIX[p]}${SUFFIX[sfx]}星`,
    en: `${PREFIX_EN[p]}${SUFFIX_EN[sfx]}`,
  };
}

/** 模様ごとの、2回目以降の一言 */
const STYLE_LINES: Record<DecorStyle, LocalizedText[]> = {
  striped: [
    { ja: "しましまです。ぐるぐる巻きになっています。", en: "Stripes. Wound all the way round." },
    { ja: "縞の数は、数えるたびに変わる気がします。", en: "The number of stripes seems to change each count." },
    { ja: "横から見ても、しましまでした。", en: "Still striped from the side." },
  ],
  dotted: [
    { ja: "水玉です。数えたくなりますが、やめておきます。", en: "Polka dots. Tempting to count. Not going to." },
    { ja: "ひとつだけ大きい点があります。理由は不明です。", en: "One dot is bigger. No explanation offered." },
    { ja: "近くで見ると、点にも点があります。", en: "Up close, the dots have dots." },
  ],
  ringed: [
    { ja: "わっかが自慢だそうです。", en: "Rather proud of the ring, apparently." },
    { ja: "わっかは薄くて、ほとんど氷でできています。", en: "The ring is thin, and mostly ice." },
    { ja: "この角度から見ると、わっかが線になります。", en: "From this angle the ring is just a line." },
  ],
  cratered: [
    { ja: "あなぼこだらけです。歴史があります。", en: "Covered in craters. It has been through things." },
    { ja: "いちばん大きい穴には、名前がついていません。", en: "The largest crater has no name yet." },
    { ja: "ぶつかった跡は、そのまま残ります。宇宙なので。", en: "Impacts stay put out here. Nothing erodes them." },
  ],
  swirl: [
    { ja: "うずまきです。見ていると眠くなります。", en: "A swirl. Watching it makes you sleepy." },
    { ja: "回っているのか、模様なのか、決められません。", en: "Spinning, or just painted that way? Undecided." },
    { ja: "中心はどこにあるのでしょうか。", en: "Where exactly is the middle of this?" },
  ],
};

export function minorPlanetLine(style: DecorStyle, count: number): LocalizedText {
  const lines = STYLE_LINES[style];
  return lines[count % lines.length];
}

export const minorPlanetCopy = {
  found: { ja: "を見つけた", en: " catalogued" },
  catalogue: { ja: "見つけた小さな星", en: "Minor planets found" },
} satisfies Record<string, LocalizedText>;
