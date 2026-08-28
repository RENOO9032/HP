import type { LocalizedText, PlanetId } from "@/types/content";
import type { Vec3 } from "@/lib/scene";

/**
 * 宇宙現象。
 *
 * それぞれが、サイトの中で一つの役割を持っている。
 * 見た目のためだけの飾りではなく、
 * 「その現象でしか表せないこと」を担当させている。
 *
 * ▼ ルール
 * 現象そのものの説明文は世界観として書いてよいが、
 * 経歴・研究成果を新しくここに書き足してはいけない。
 * 星雲が示す語やパルサーが読み上げる経歴は、
 * planets.ts / timeline.ts にすでにある内容だけを参照する。
 */

export type PhenomenonId =
  | "wormhole-a"
  | "wormhole-b"
  | "nebula"
  | "pulsar"
  | "lens"
  | "station"
  | "dyson"
  | "belt-near"
  | "belt-far"
  | "comet";

export type Phenomenon = {
  id: PhenomenonId;
  position: Vec3;
  label: LocalizedText;
  title: LocalizedText;
  body: LocalizedText;
  color: string;
};

export const phenomena: Record<PhenomenonId, Phenomenon> = {
  "wormhole-a": {
    id: "wormhole-a",
    position: [46, 22, 6],
    color: "#A78BFA",
    label: { ja: "ワームホール", en: "Wormhole" },
    title: { ja: "ワームホール（手前）", en: "Wormhole (near side)" },
    body: {
      ja: "入ると、反対側の口から出ます。距離を飛ばして、遠くの惑星へ一気に近づけます。\n\n近道が用意されている宇宙は、なかなか親切だと思います。",
      en: "Go in here, come out the other mouth. It skips the distance and drops you near the far planets.\n\nA universe that comes with shortcuts is a considerate one.",
    },
  },
  "wormhole-b": {
    id: "wormhole-b",
    position: [-52, -18, -178],
    color: "#C4B5FD",
    label: { ja: "ワームホール", en: "Wormhole" },
    title: { ja: "ワームホール（奥）", en: "Wormhole (far side)" },
    body: {
      ja: "こちらが出口です。もちろん、逆向きにも通れます。\n\n行き止まりではないところが、いいところです。",
      en: "This is the far mouth. It works in both directions, naturally.\n\nThe good thing about it is that it is not a dead end.",
    },
  },
  nebula: {
    id: "nebula",
    position: [-84, 26, -66],
    color: "#67E8F9",
    label: { ja: "星雲", en: "Nebula" },
    title: { ja: "星雲 — 言葉が生まれる場所", en: "Nebula — where words form" },
    body: {
      ja: "ちらばった粒が集まって、少しのあいだだけ言葉の形になります。\n\nどれも、この星系で進んでいる研究と事業の名前です。まだ形になりきっていないものもあります。",
      en: "Scattered particles gather and hold the shape of a word for a moment.\n\nEach one names something being worked on in this system. Some of them have not finished forming.",
    },
  },
  pulsar: {
    id: "pulsar",
    position: [64, -34, -50],
    color: "#FDE68A",
    label: { ja: "パルサー", en: "Pulsar" },
    title: { ja: "パルサー — 時間を刻むもの", en: "Pulsar — the one keeping time" },
    body: {
      ja: "決まった間隔で光ります。心臓とよく似た規則正しさです。\n\n一度光るたび、この星系に来るまでの出来事を、順番に1つずつ映します。",
      en: "It flashes at a fixed interval — about as regular as a heartbeat.\n\nWith each flash it shows one more step of how this system came to be, in order.",
    },
  },
  lens: {
    id: "lens",
    position: [-70, -40, 26],
    color: "#93C5FD",
    label: { ja: "重力レンズ", en: "Gravitational lens" },
    title: { ja: "重力レンズ", en: "Gravitational Lens" },
    body: {
      ja: "重いものが空間を曲げ、その向こうの星の光を回り込ませています。ふつうなら隠れて見えないものが、ふちに輪になって現れます。\n\n見えないものを見る方法は、まっすぐ覗くことだけではありません。",
      en: "Something heavy is bending space, and the light of whatever lies behind it curves around the edge into a ring.\n\nLooking straight at a thing is not the only way to see it.",
    },
  },
  station: {
    id: "station",
    position: [18, 30, 44],
    color: "#E2E8F0",
    label: { ja: "宇宙ステーション", en: "Station" },
    title: { ja: "宇宙ステーション", en: "Orbital Station" },
    body: {
      ja: "星系全体を静かに見渡せる場所です。\n\n飛び回るのに疲れたら、ここから全部まとめて読めます。",
      en: "A quiet place with a view of the whole system.\n\nIf flying around gets tiring, everything can be read from here instead.",
    },
  },
  dyson: {
    id: "dyson",
    position: [300, 208, 258],
    color: "#FBBF24",
    label: { ja: "ダイソン球", en: "Dyson sphere" },
    title: { ja: "ダイソン球（建設中）", en: "Dyson Sphere (under construction)" },
    body: {
      ja: "恒星をまるごと囲って、そのエネルギーを全部使おうという構造物です。まだ骨組みしかありません。\n\n一つの発見を一度だけ使うのではなく、出てくるエネルギーを全部受け止める。創薬インフラで考えていることも、規模は違いますが同じ形です。",
      en: "A structure meant to enclose a star and use everything it puts out. So far it is only a frame.\n\nRather than using one discovery once, catch everything the source produces. The drug discovery infrastructure is the same shape of idea at a different scale.",
    },
  },
  "belt-near": {
    id: "belt-near",
    position: [6, -4, 6],
    color: "#A8A29E",
    label: { ja: "小惑星帯", en: "Asteroid belt" },
    title: { ja: "小惑星帯", en: "The Asteroid Belt" },
    body: {
      ja: "岩の集まりです。通り抜けないと先へ行けません。避けて回り込むこともできますが、時間がかかります。\n\nぶつかっても壊れません。速度が落ちるだけです。",
      en: "A field of rock. You have to pass through it to get on. You can go around, but it takes longer.\n\nBumping into it breaks nothing. You just lose speed.",
    },
  },
  "belt-far": {
    id: "belt-far",
    position: [-10, 8, -150],
    color: "#A8A29E",
    label: { ja: "小惑星帯", en: "Asteroid belt" },
    title: { ja: "第二小惑星帯", en: "The Second Belt" },
    body: {
      ja: "奥にもう1本あります。手前のものより粒が大きく、密です。\n\n先へ進むほど障害が増えるのは、だいたいどこでも同じです。",
      en: "There is a second one further in — coarser and denser than the first.\n\nObstacles getting thicker the further you go is fairly universal.",
    },
  },
  comet: {
    id: "comet",
    position: [0, 0, 0],
    color: "#7DD3FC",
    label: { ja: "彗星", en: "Comet" },
    title: { ja: "彗星 — 新着", en: "Comet — Updates" },
    body: {
      ja: "決まった周期で戻ってきて、そのたびに新しい知らせを運びます。\n\n（お知らせはまだ登録されていません。src/content/updates.ts に書き足すと、ここに出ます）",
      en: "It comes back on a fixed cycle, carrying whatever is new.\n\n(No updates registered yet. Add them in src/content/updates.ts and they will appear here.)",
    },
  },
};

/** ワームホールの行き先。互いの位置へ飛ばす */
export const wormholeLinks: Record<string, PhenomenonId> = {
  "wormhole-a": "wormhole-b",
  "wormhole-b": "wormhole-a",
};

/**
 * 星雲の中で形になる言葉。
 * すべて planets.ts の本文にすでに出てくる語だけを使う。
 */
export const nebulaWords: LocalizedText[] = [
  { ja: "T1リラクソメトリ", en: "T1 relaxometry" },
  { ja: "NV中心", en: "NV centre" },
  { ja: "蛍光ナノダイヤモンド", en: "Fluorescent nanodiamond" },
  { ja: "ROS動態", en: "ROS dynamics" },
  { ja: "破骨細胞", en: "Osteoclast" },
  { ja: "薬効評価", en: "Efficacy evaluation" },
  { ja: "創薬インフラ", en: "Drug discovery infrastructure" },
];

/**
 * 超新星。
 * 転機にあたる惑星を初めて開いたときに、静かに広がる。
 */
export type Supernova = {
  id: string;
  /** どの惑星を開いたときに始まるか */
  trigger: PlanetId;
  position: Vec3;
  color: string;
  message: LocalizedText;
};

export const supernovae: Supernova[] = [
  {
    id: "sn-medicine",
    trigger: "medicine",
    position: [92, -46, 40],
    color: "#FB7185",
    message: {
      ja: "遠くで何かが静かに広がりました。転機は、たいてい後から気づきます。",
      en: "Something quietly expanded, far off. Turning points are usually noticed late.",
    },
  },
  {
    id: "sn-fracture",
    trigger: "fracture",
    position: [-38, 78, -58],
    color: "#FDE68A",
    message: {
      ja: "また一つ、光が広がりました。壊れた場所から始まるものがあります。",
      en: "Another one opened out. Some things start at the break.",
    },
  },
  {
    id: "sn-venture",
    trigger: "venture",
    position: [118, 42, -132],
    color: "#FBBF24",
    message: {
      ja: "三つ目です。ここから先は、広がっていく一方です。",
      en: "That is the third. From here it only spreads.",
    },
  },
];
