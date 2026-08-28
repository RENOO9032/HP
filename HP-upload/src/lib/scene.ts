import type { PlanetId } from "@/types/content";

export type Vec3 = [number, number, number];

export type PlanetSceneConfig = {
  id: PlanetId;
  position: Vec3;
  radius: number;
  /** 自転速度（rad/s） */
  spin: number;
  /** 自転軸の傾き（rad） */
  tilt: number;
  color: string;
  glow: string;
};

/**
 * 惑星の3D配置。
 *
 * 出発地点のまわりに、上下左右・前後へ散らしている。
 * 一列に並べると、その線から外れた方向へ飛んだ人には
 * 何もない宇宙になってしまうため。
 * 数値は units（1惑星の半径がおよそ3）。
 */
export const planetScene: Record<PlanetId, PlanetSceneConfig> = {
  origin: {
    id: "origin",
    position: [-46, 14, 34],
    radius: 3.4,
    spin: 0.055,
    tilt: 0.32,
    color: "#34D399",
    glow: "#38BDF8",
  },
  medicine: {
    id: "medicine",
    position: [56, -18, 18],
    radius: 3.2,
    spin: 0.07,
    tilt: -0.18,
    color: "#FB7185",
    glow: "#F43F5E",
  },
  fracture: {
    id: "fracture",
    position: [8, 44, -34],
    radius: 3.0,
    spin: 0.045,
    tilt: 0.45,
    color: "#F5F0E6",
    glow: "#FDE68A",
  },
  quantum: {
    id: "quantum",
    position: [-40, -28, -74],
    radius: 3.9,
    spin: 0.08,
    tilt: -0.4,
    color: "#22D3EE",
    glow: "#67E8F9",
  },
  venture: {
    id: "venture",
    position: [70, 16, -86],
    radius: 3.5,
    spin: 0.06,
    tilt: 0.24,
    color: "#FBBF24",
    glow: "#FCD34D",
  },
  horizon: {
    id: "horizon",
    position: [-18, -6, -156],
    radius: 2.8,
    spin: 0.035,
    tilt: -0.3,
    color: "#8B5CF6",
    glow: "#C4B5FD",
  },
};

/** 星系マップ: 航路を斜め後方から見下ろす固定の構図 */
export const MAP_POSITION: Vec3 = [26, 78, 178];
export const MAP_TARGET: Vec3 = [4, -2, -60];
/** 画面が縦長なほどカメラを引く倍率の上限 */
export const MAP_ASPECT_PULLBACK = 1.55;
/** 星座の上に空けておく余白（上部バーの分） */
export const MAP_TOP_MARGIN = 0.13;

/**
 * オープニングのカメラ。
 * 惑星を大きく映さず、暗闇の広さと遠くの光だけを見せる構図にしている。
 */
export const INTRO_POSITION: Vec3 = [8, 16, 132];
export const INTRO_TARGET: Vec3 = [0, 54, -30];

/** 自由操縦の開始位置。オープニングのカメラのすぐ前 */
export const FLIGHT_START_POSITION: Vec3 = [4, 6, 62];
/** 操縦を始めたときに機首を向ける先（天体が多い方向） */
export const FLIGHT_LOOK_AT: Vec3 = [0, 0, -40];

/** 自動航行の所要時間（要件 FR-04: 1.5〜2.5秒） */
export const TRAVEL_DURATION_MS = 2200;
export const INTRO_TRANSITION_MS = 1700;
/** prefers-reduced-motion 時のクロスフェード時間 */
export const REDUCED_TRANSITION_MS = 420;

/**
 * 太陽の位置。
 * 惑星シェーダーの LIGHT_DIR = normalize(0.72, 0.5, 0.62) と同じ向きに置き、
 * 「明るい面はいつも太陽側」という当たり前が成り立つようにしている。
 */
export const SUN_POSITION: Vec3 = [300, 208, 258];

/** ブラックホール。星系の外れに置く */
export const BLACK_HOLE_POSITION: Vec3 = [-118, -46, -128];

/** 星空・星雲を置く距離。カメラに追従させるので視差は出ない */
export const SKY_RADIUS = 1600;
export const NEBULA_RADIUS = 1400;
