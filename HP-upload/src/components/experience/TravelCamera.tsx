"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  INTRO_POSITION,
  INTRO_TARGET,
  INTRO_TRANSITION_MS,
  MAP_ASPECT_PULLBACK,
  MAP_POSITION,
  MAP_TARGET,
  MAP_TOP_MARGIN,
  TRAVEL_DURATION_MS,
  planetScene,
} from "@/lib/scene";
import type { PlanetId } from "@/types/content";
import type { JourneyView } from "@/components/journey/JourneyProvider";
import { SPACE_CANVAS_ID } from "./SpaceCanvasId";

const WORLD_UP = new THREE.Vector3(0, 1, 0);

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

type TravelCameraProps = {
  view: JourneyView;
  activePlanet: PlanetId | null;
  travelToken: number;
  skipToken: number;
  instant: boolean;
  panelOffset: boolean;
  onArrive: () => void;
  shipTargetRef: React.RefObject<THREE.Vector3>;
};

export function TravelCamera({
  view,
  activePlanet,
  travelToken,
  skipToken,
  instant,
  panelOffset,
  onArrive,
  shipTargetRef,
}: TravelCameraProps) {
  const camera = useThree((state) => state.camera as THREE.PerspectiveCamera);
  const size = useThree((state) => state.size);

  const fromPosition = useMemo(() => new THREE.Vector3(), []);
  const fromTarget = useMemo(() => new THREE.Vector3(), []);
  const toPosition = useMemo(() => new THREE.Vector3(), []);
  const toTarget = useMemo(() => new THREE.Vector3(), []);
  const currentTarget = useMemo(
    () => new THREE.Vector3(...INTRO_TARGET),
    [],
  );
  const scratchDir = useMemo(() => new THREE.Vector3(), []);
  const scratchRight = useMemo(() => new THREE.Vector3(), []);

  const elapsed = useRef(0);
  const duration = useRef(0);
  const arrived = useRef(true);
  const orbit = useRef({ azimuth: 0, elevation: 0 });
  const dragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });

  // 目的地の姿勢を計算する
  const computePose = useMemo(() => {
    return (
      targetView: JourneyView,
      planet: PlanetId | null,
      outPosition: THREE.Vector3,
      outTarget: THREE.Vector3,
    ) => {
      const aspect = Math.max(size.width / Math.max(size.height, 1), 0.3);
      const halfFov = THREE.MathUtils.degToRad(camera.fov) / 2;

      if (targetView === "planet" && planet) {
        const config = planetScene[planet];
        const center = new THREE.Vector3(...config.position);
        const { azimuth, elevation } = orbit.current;
        // 惑星の少し上・斜め前から見る位置
        const baseAzimuth = 0.6 + azimuth;
        const baseElevation = 0.22 + elevation;
        /*
         * 惑星の直径が画面の高さの半分ほどになる距離。
         * ここが遠いと「惑星に着いた」感じがせず、
         * 近すぎると画面が惑星の表面で埋まってしまう。
         */
        const distance =
          config.radius * (panelOffset ? 5.2 : 4.6) + (aspect < 1 ? 2.5 : 0);

        scratchDir.set(
          Math.cos(baseElevation) * Math.sin(baseAzimuth),
          Math.sin(baseElevation),
          Math.cos(baseElevation) * Math.cos(baseAzimuth),
        );
        outPosition.copy(center).addScaledVector(scratchDir, distance);

        outTarget.copy(center);
        if (panelOffset) {
          // 情報パネル（画面右40%）を避けて、惑星を左側に置く
          scratchRight
            .copy(scratchDir)
            .negate()
            .cross(WORLD_UP)
            .normalize();
          outTarget.addScaledVector(scratchRight, config.radius * 1.5);
        }
        return;
      }

      if (targetView === "map") {
        const tan = Math.tan(halfFov);
        // 航路を斜め後方から見下ろす固定の構図。
        // 画面が縦長なほど引いて、6惑星が縦に収まるようにする。
        const pullback = THREE.MathUtils.clamp(
          1.7 / aspect,
          1,
          MAP_ASPECT_PULLBACK,
        );
        outTarget.set(...MAP_TARGET);
        scratchDir
          .set(
            MAP_POSITION[0] - MAP_TARGET[0],
            MAP_POSITION[1] - MAP_TARGET[1],
            MAP_POSITION[2] - MAP_TARGET[2],
          );
        const distance = scratchDir.length() * pullback;
        scratchDir.normalize();
        outPosition.copy(outTarget).addScaledVector(scratchDir, distance);
        // 惑星カードのリストと重ならないよう、星座を画面上側へ寄せる
        const shift = 2 * distance * tan * MAP_TOP_MARGIN;
        outPosition.y -= shift;
        outTarget.y -= shift;
        return;
      }

      outPosition.set(...INTRO_POSITION);
      outTarget.set(...INTRO_TARGET);
    };
  }, [camera, size.width, size.height, panelOffset, scratchDir, scratchRight]);

  /*
   * 新しい目的地が決まったら、いまの姿勢を出発点として記録するだけにする。
   * 目的地そのものは毎フレーム計算し直す（下の useFrame）。
   * こうしておくと、画面サイズの変化・ドラッグ・惑星の切り替えが
   * 途中で起きても、必ず目的地に到着する。
   */
  useEffect(() => {
    fromPosition.copy(camera.position);
    fromTarget.copy(currentTarget);
    elapsed.current = 0;
    duration.current = instant
      ? 0
      : view === "planet"
        ? TRAVEL_DURATION_MS
        : INTRO_TRANSITION_MS;
    arrived.current = false;
    // travelToken が変わるたびに出発点を取り直す
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [travelToken]);

  // Skip: 残りの演出を打ち切って目的地の姿勢へ移す
  useEffect(() => {
    if (skipToken === 0) return;
    elapsed.current = duration.current;
  }, [skipToken]);

  // 惑星付近ではドラッグで視点を少しだけ回せる（要件 §5.2）
  useEffect(() => {
    const element = document.getElementById(SPACE_CANVAS_ID);
    if (!element) return;

    const onPointerDown = (event: PointerEvent) => {
      if (view !== "planet") return;
      dragging.current = true;
      lastPointer.current = { x: event.clientX, y: event.clientY };
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging.current || view !== "planet") return;
      const dx = event.clientX - lastPointer.current.x;
      const dy = event.clientY - lastPointer.current.y;
      lastPointer.current = { x: event.clientX, y: event.clientY };
      orbit.current.azimuth = THREE.MathUtils.clamp(
        orbit.current.azimuth - dx * 0.005,
        -0.75,
        0.75,
      );
      orbit.current.elevation = THREE.MathUtils.clamp(
        orbit.current.elevation + dy * 0.004,
        -0.45,
        0.45,
      );
    };
    const stop = () => {
      dragging.current = false;
    };

    element.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      element.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [view]);

  // 惑星が変わったらドラッグ量をリセット
  useEffect(() => {
    orbit.current.azimuth = 0;
    orbit.current.elevation = 0;
  }, [activePlanet]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    // 目的地は毎フレーム計算する（画面サイズやドラッグに追従させるため）
    computePose(view, activePlanet, toPosition, toTarget);

    if (!arrived.current) {
      elapsed.current += delta * 1000;
      const t =
        duration.current <= 0
          ? 1
          : THREE.MathUtils.clamp(elapsed.current / duration.current, 0, 1);
      const eased = easeInOutCubic(t);
      camera.position.lerpVectors(fromPosition, toPosition, eased);
      currentTarget.lerpVectors(fromTarget, toTarget, eased);
      camera.lookAt(currentTarget);
      if (t >= 1) {
        arrived.current = true;
        onArrive();
      }
    } else {
      // 到着後: ドラッグや画面サイズ変更にゆっくり追従する
      camera.position.lerp(toPosition, Math.min(delta * 3.2, 1));
      currentTarget.lerp(toTarget, Math.min(delta * 3.2, 1));
      camera.lookAt(currentTarget);
    }

    // 探査機は常にカメラと目的地の間に置き、映画的な第三者視点を保つ
    if (shipTargetRef.current) {
      shipTargetRef.current
        .copy(camera.position)
        .lerp(currentTarget, view === "planet" ? 0.42 : 0.3);
      shipTargetRef.current.y -= view === "intro" ? 1.1 : 1.4;
    }
  });

  return null;
}
