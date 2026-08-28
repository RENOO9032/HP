import type { Vec3 } from "./scene";
import type { PlanetId } from "@/types/content";

/**
 * 本文を持たない「風景としての天体」。
 *
 * 6つの惑星はプロフィールの各章にあたるので増やせない。
 * そのかわり、飛んでいる途中で出会う天体をたくさん置いている。
 * ここに並ぶものは経歴とは無関係の装飾で、クリックしても本文は開かない。
 *
 * ▼ 配置の考え方
 * 一方向に固めると、そちらへ飛ばなかった人には「何もない宇宙」になってしまう。
 * そこで、出発地点を包む球殻の中に、全方向へ散らしている。
 * どちらを向いて飛び出しても、必ず何かが視界に入る。
 */

export type DecorStyle = "striped" | "dotted" | "ringed" | "cratered" | "swirl";

export type DecorBody = {
  id: string;
  /** 図鑑に載る通し番号（名前の生成に使う） */
  index: number;
  position: Vec3;
  radius: number;
  color: string;
  accent: string;
  style: DecorStyle;
  spin: number;
  ring?: boolean;
};

/** 装飾天体を散らす球殻の中心と、内側・外側の半径 */
const FIELD_CENTER: Vec3 = [0, 0, -30];
const FIELD_INNER = 34;
const FIELD_OUTER = 205;
const FIELD_COUNT = 46;

const PALETTE: { color: string; accent: string }[] = [
  { color: "#FB923C", accent: "#FFEDD5" },
  { color: "#F472B6", accent: "#FCE7F3" },
  { color: "#5EEAD4", accent: "#CCFBF1" },
  { color: "#FACC15", accent: "#FEF9C3" },
  { color: "#A78BFA", accent: "#EDE9FE" },
  { color: "#93C5FD", accent: "#DBEAFE" },
  { color: "#FDA4AF", accent: "#FFE4E6" },
  { color: "#86EFAC", accent: "#DCFCE7" },
];

const STYLES: DecorStyle[] = [
  "striped",
  "dotted",
  "ringed",
  "cratered",
  "swirl",
];

/** 種を固定した擬似乱数。ビルドのたびに星の並びが変わらないようにする */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildField(): DecorBody[] {
  const random = mulberry32(20260826);
  const bodies: DecorBody[] = [];

  for (let i = 0; i < FIELD_COUNT; i += 1) {
    // 球殻内に一様に散らす（半径は3乗根を取ると内側に偏らない）
    const u = random();
    const radius =
      Math.cbrt(
        u * (FIELD_OUTER ** 3 - FIELD_INNER ** 3) + FIELD_INNER ** 3,
      );
    const theta = random() * Math.PI * 2;
    const phi = Math.acos(2 * random() - 1);

    const palette = PALETTE[Math.floor(random() * PALETTE.length)];
    const style = STYLES[Math.floor(random() * STYLES.length)];
    // 遠いものほど大きくして、遠近で見え方がそろうようにする
    const size = 0.9 + random() * 1.5 + (radius / FIELD_OUTER) * 1.4;

    bodies.push({
      id: `d${i}`,
      index: i,
      position: [
        FIELD_CENTER[0] + radius * Math.sin(phi) * Math.cos(theta),
        // 上下はやや平たくして、極端に上や下だけに行かないようにする
        FIELD_CENTER[1] + radius * Math.cos(phi) * 0.62,
        FIELD_CENTER[2] + radius * Math.sin(phi) * Math.sin(theta),
      ],
      radius: size,
      color: palette.color,
      accent: palette.accent,
      style,
      spin: 0.08 + random() * 0.22,
      ring: random() > 0.78,
    });
  }

  return bodies;
}

export const decorBodies: DecorBody[] = buildField();

export type Moon = {
  id: string;
  around: PlanetId;
  distance: number;
  radius: number;
  color: string;
  speed: number;
  tilt: number;
};

/** 惑星のまわりを回る小さな月 */
export const moons: Moon[] = [
  {
    id: "m-medicine",
    around: "medicine",
    distance: 6.2,
    radius: 0.42,
    color: "#FECDD3",
    speed: 0.5,
    tilt: 0.4,
  },
  {
    id: "m-fracture",
    around: "fracture",
    distance: 5.4,
    radius: 0.32,
    color: "#E7E5E4",
    speed: 0.66,
    tilt: -0.6,
  },
  {
    id: "m-venture",
    around: "venture",
    distance: 7.6,
    radius: 0.5,
    color: "#FDE68A",
    speed: 0.42,
    tilt: 0.22,
  },
  {
    id: "m-horizon",
    around: "horizon",
    distance: 5.6,
    radius: 0.36,
    color: "#DDD6FE",
    speed: 0.55,
    tilt: -0.35,
  },
  {
    id: "m-quantum",
    around: "quantum",
    distance: 8.4,
    radius: 0.34,
    color: "#A5F3FC",
    speed: 0.38,
    tilt: 0.8,
  },
];

/** 通り抜けて遊べる小惑星帯。出発地点のすぐ近くに置き、最初の見どころにする */
export const asteroidBelt = {
  center: [6, -4, 6] as Vec3,
  innerRadius: 22,
  outerRadius: 38,
  thickness: 9,
  count: 160,
};

/** もう1本、奥にも置いて、空白が続かないようにする */
export const asteroidBeltFar = {
  center: [-10, 8, -150] as Vec3,
  innerRadius: 26,
  outerRadius: 44,
  thickness: 11,
  count: 140,
};

/**
 * 大きな漂流天体。
 *
 * 決まった軌道をゆっくり回るだけだが、時刻から位置が一意に決まるので、
 * 描画側と当たり判定側で同じ計算をすれば必ず一致する。
 * （状態を共有しなくても、ぶつかり判定が成立する）
 */
export type Wanderer = {
  id: string;
  radius: number;
  center: Vec3;
  orbitRadius: number;
  /** 1秒あたりの角度（rad） */
  speed: number;
  phase: number;
  /** 軌道面の傾き */
  tilt: number;
  color: string;
  /** ごつごつ具合 */
  detail: number;
};

export const wanderers: Wanderer[] = [
  {
    id: "w1",
    radius: 11,
    center: [10, 6, -20],
    orbitRadius: 74,
    speed: 0.024,
    phase: 0.4,
    tilt: 0.22,
    color: "#9A8F80",
    detail: 0,
  },
  {
    id: "w2",
    radius: 8,
    center: [-20, -10, -70],
    orbitRadius: 96,
    speed: -0.017,
    phase: 2.1,
    tilt: -0.5,
    color: "#8B8578",
    detail: 1,
  },
  {
    id: "w3",
    radius: 14,
    center: [0, 0, -110],
    orbitRadius: 132,
    speed: 0.012,
    phase: 4.0,
    tilt: 0.65,
    color: "#A8A29E",
    detail: 0,
  },
  {
    id: "w4",
    radius: 7,
    center: [30, 20, 10],
    orbitRadius: 58,
    speed: -0.031,
    phase: 1.2,
    tilt: 0.9,
    color: "#7C7468",
    detail: 1,
  },
  {
    id: "w5",
    radius: 16,
    center: [-30, 10, -150],
    orbitRadius: 150,
    speed: 0.009,
    phase: 5.4,
    tilt: -0.28,
    color: "#B0A79A",
    detail: 0,
  },
];

/** 時刻から漂流天体の位置を求める。描画と当たり判定の両方から呼ぶ */
export function wandererPosition(
  wanderer: Wanderer,
  time: number,
  out: { x: number; y: number; z: number },
) {
  const angle = wanderer.phase + time * wanderer.speed;
  const x = Math.cos(angle) * wanderer.orbitRadius;
  const z = Math.sin(angle) * wanderer.orbitRadius;
  // 軌道面を傾ける（X軸まわり）
  const cos = Math.cos(wanderer.tilt);
  const sin = Math.sin(wanderer.tilt);
  out.x = wanderer.center[0] + x;
  out.y = wanderer.center[1] + z * sin;
  out.z = wanderer.center[2] + z * cos;
}
