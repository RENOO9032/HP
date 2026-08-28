import type { LocalizedText } from "@/types/content";
import type { Vec3 } from "@/lib/scene";

/**
 * 宇宙に隠してある「触れるもの」。
 *
 * 目的は探索の動機をつくること。訪問者が「あれは何だろう」と思って
 * 近づいたときに、短い言葉が返ってくる。
 *
 * ▼ 内容のルール
 * ここに書くのは宇宙side の世界観のテキストだけにする。
 * 経歴・学歴・研究成果など、事実として受け取られる情報は絶対に置かない。
 * （それらは src/content/planets.ts と profile.ts にのみ書く）
 */

export type DiscoveryKind =
  | "fragment"
  | "beacon"
  | "signpost"
  | "capsule"
  | "probe"
  | "vending"
  | "sock"
  | "roadwork"
  | "youarehere";

export type Discovery = {
  id: string;
  kind: DiscoveryKind;
  position: Vec3;
  color: string;
  /** かけら以外は、触れると短いメッセージが開く */
  title?: LocalizedText;
  body?: LocalizedText;
  /** 標識に書く文字 */
  signs?: { left: string; right: string };
};

/** 集める対象。7個そろうと隠しメッセージが開く */
export const FRAGMENT_TOTAL = 7;

export const discoveries: Discovery[] = [
  // ── 星のかけら（集める） ─────────────────────────────
  { id: "f1", kind: "fragment", position: [-18, 16, 42], color: "#67E8F9" },
  { id: "f2", kind: "fragment", position: [34, -20, 40], color: "#FDE68A" },
  { id: "f3", kind: "fragment", position: [-52, -12, -22], color: "#F9A8D4" },
  { id: "f4", kind: "fragment", position: [24, 38, 8], color: "#A7F3D0" },
  { id: "f5", kind: "fragment", position: [-14, -34, -104], color: "#C4B5FD" },
  { id: "f6", kind: "fragment", position: [62, 30, -40], color: "#FDBA74" },
  { id: "f7", kind: "fragment", position: [-30, 20, -132], color: "#93C5FD" },

  // ── 触ると何か起きるもの ────────────────────────────
  {
    id: "buoy",
    kind: "beacon",
    position: [16, 10, 24],
    color: "#22D3EE",
    title: { ja: "観測ブイ", en: "Observation Buoy" },
    body: {
      ja: "点滅を続けている観測ブイ。ここから先は、まだ誰も測っていない領域です。\n\n測れないものは、無いのと同じ扱いを受けてしまう。だからまず、測れるようにしたい。",
      en: "A buoy that keeps blinking. Everything beyond this point is unmeasured territory.\n\nWhat cannot be measured tends to be treated as if it does not exist. So the first job is to make it measurable.",
    },
  },
  {
    id: "signpost",
    kind: "signpost",
    position: [-30, -16, 12],
    color: "#FBBF24",
    title: { ja: "宇宙の標識", en: "A Signpost in Space" },
    signs: { left: "← SAGA", right: "FRONTIER →" },
    body: {
      ja: "誰が立てたのか分からない標識。左は生まれた場所、右はまだ名前のない領域を指しています。\n\nどちらの矢印も、同じ一本の道の上にあります。",
      en: "A signpost nobody remembers putting here. One arrow points home, the other toward territory that has no name yet.\n\nBoth arrows sit on the same road.",
    },
  },
  {
    id: "capsule",
    kind: "capsule",
    position: [40, 6, -118],
    color: "#C4B5FD",
    title: { ja: "タイムカプセル", en: "Time Capsule" },
    body: {
      ja: "側面に「2049」とだけ刻まれた容器。開封予定日までは開きません。\n\n中身は、そのとき何ができているかによって決まります。",
      en: "A container with just \"2049\" engraved on its side. It will not open before that date.\n\nWhat is inside depends on what has been built by then.",
    },
  },
  {
    id: "probe",
    kind: "probe",
    position: [-56, 22, -78],
    color: "#94A3B8",
    title: { ja: "先行機", en: "The Probe Ahead" },
    body: {
      ja: "ずっと前にここを通った機体。もう応答はありませんが、まだ電波だけは出し続けています。\n\n誰かが先に進んだ跡がある、というだけで進みやすくなることがあります。",
      en: "A craft that came through here long ago. It no longer answers, but it is still transmitting.\n\nSometimes the only thing that makes a path easier is knowing that someone went ahead of you.",
    },
  },
  // ── ここから下は、ただの冗談 ──────────────────────
  {
    id: "vending",
    kind: "vending",
    position: [26, -12, 78],
    color: "#F87171",
    title: { ja: "自動販売機", en: "Vending Machine" },
    body: {
      ja: "宇宙空間に自動販売機が浮いています。電源は入っていません。\n\nそれはそうです。ここは宇宙です。",
      en: "A vending machine, floating in deep space. It is not plugged in.\n\nOf course it isn't. This is space.",
    },
  },
  {
    id: "sock",
    kind: "sock",
    position: [-34, 30, 60],
    color: "#F9A8D4",
    title: { ja: "片方だけの靴下", en: "One Sock" },
    body: {
      ja: "靴下が漂っています。片方だけです。\n\nもう片方がどこにあるのかは、宇宙でもやはり分かりません。",
      en: "A sock, drifting. Just the one.\n\nWhere the other one went remains unsolved, even out here.",
    },
  },
  {
    id: "roadwork",
    kind: "roadwork",
    position: [50, -30, -14],
    color: "#FBBF24",
    title: { ja: "工事中", en: "Under Construction" },
    body: {
      ja: "「この領域は拡張中です。ご不便をおかけします。」\n\n完成予定日は書かれていません。だいたいそういうものです。",
      en: "\"This region is being expanded. Sorry for the inconvenience.\"\n\nNo completion date is given. That is usually how it goes.",
    },
  },
  {
    id: "youarehere",
    kind: "youarehere",
    position: [4, -40, 34],
    color: "#5EEAD4",
    title: { ja: "現在地", en: "You Are Here" },
    body: {
      ja: "案内板が立っています。矢印が1本あり、その先に「ここ」と書いてあります。\n\n情報としては正確です。",
      en: "A map board with a single arrow. The arrow points at a label that reads \"here\".\n\nFactually, it is correct.",
    },
  },
];

export const fragments = discoveries.filter(
  (item) => item.kind === "fragment",
);
export const interactables = discoveries.filter(
  (item) => item.kind !== "fragment",
);

/** 探査機（自分の機体）をクリックしたときに出るログ。要件 FR-14 */
export const founderLog = {
  id: "founder-log",
  title: { ja: "Founder Log", en: "Founder Log" } satisfies LocalizedText,
  body: {
    ja: "探査機に触れました。\n\n学生時代に医学部受験向けの教育事業を立ち上げ、経営した経験があります。技術と同じくらい、届け方を考える時間でした。",
    en: "You touched the probe.\n\nAs a student I founded and ran an education business for medical school applicants. It taught me that how something reaches people matters as much as the thing itself.",
  } satisfies LocalizedText,
};

/** かけらを全部集めたときに開くメッセージ */
export const fragmentReward = {
  id: "all-fragments",
  title: { ja: "7つのかけら", en: "Seven Fragments" } satisfies LocalizedText,
  body: {
    ja: "全部集まりました。\n\nばらばらに落ちていたものを、順番に拾って並べると、一つの形になる。このサイトでやろうとしていることも、たぶん同じです。\n\n見つけてくれてありがとう。",
    en: "That is all of them.\n\nPieces scattered in different places, picked up one at a time, turn out to make a single shape. That is more or less what this whole site is trying to do.\n\nThank you for looking.",
  } satisfies LocalizedText,
};
