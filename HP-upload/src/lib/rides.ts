import * as THREE from "three";
import { rides as rideContent, ridesById, type Ride, type RideId } from "@/content/rides";

export type { Ride, RideId };
export { ridesById };
export const rides = rideContent;

/**
 * コースの通過点から、滑らかな曲線を作る。
 *
 * 描画側（管やリングの配置）と、乗っているあいだの位置計算の両方から呼ぶ。
 * 同じ曲線を使わないと、管の外を飛ぶことになってしまう。
 */
const cache = new Map<RideId, THREE.CatmullRomCurve3>();

export function rideCurve(ride: Ride): THREE.CatmullRomCurve3 {
  const cached = cache.get(ride.id);
  if (cached) return cached;
  const curve = new THREE.CatmullRomCurve3(
    ride.path.map((point) => new THREE.Vector3(...point)),
    ride.closed ?? false,
    "catmullrom",
    0.5,
  );
  cache.set(ride.id, curve);
  return curve;
}
