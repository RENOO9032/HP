/**
 * 自由操縦モードの入力。
 *
 * キーボード・マウス・タッチのどれから来た入力も、この1つのオブジェクトに集約する。
 * 描画ループは毎フレームここを読むだけなので、React の再描画を挟まずに済み、
 * 入力の遅延もフレーム落ちも起きない。
 */
export type FlightInput = {
  /** 前進 0..1 */
  thrust: number;
  /** 減速 0..1 */
  brake: number;
  /** ヨー（左右） -1..1 */
  yaw: number;
  /** ピッチ（上下） -1..1 */
  pitch: number;
  /** ロール -1..1 */
  roll: number;
  /** ブースト */
  boost: boolean;
};

export const flightInput: FlightInput = {
  thrust: 0,
  brake: 0,
  yaw: 0,
  pitch: 0,
  roll: 0,
  boost: false,
};

export function resetFlightInput() {
  flightInput.thrust = 0;
  flightInput.brake = 0;
  flightInput.yaw = 0;
  flightInput.pitch = 0;
  flightInput.roll = 0;
  flightInput.boost = false;
}

/** 操縦の基本パラメータ */
export const FLIGHT = {
  /** 最大推力（units/s^2） */
  acceleration: 17,
  boostMultiplier: 2.6,
  /** 速度減衰（1秒あたりに残る割合）。小さいほど早く止まる */
  drag: 0.3,
  maxSpeed: 32,
  boostMaxSpeed: 74,
  /** 旋回速度（rad/s） */
  turnSpeed: 1.1,
  rollSpeed: 1.4,
  /** 入力の追従の滑らかさ */
  inputSmoothing: 7,
  /**
   * 宇宙の外周。天体を散らした球殻をひとまわり包む大きさにしている。
   * これを超えると静かに引き戻す。迷子にならないための唯一の制約。
   */
  boundaryCenter: [0, 0, -30] as const,
  boundaryRadius: 240,
  /** この距離まで近づくと惑星に接舷できる */
  dockDistanceFactor: 4.6,
} as const;
