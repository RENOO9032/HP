"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { planetOrder } from "@/content/planets";
import { FLIGHT, flightInput, resetFlightInput } from "@/lib/flightInput";
import { wanderers, wandererPosition } from "@/lib/decorations";
import { villagers } from "@/content/villagers";
import { rideCurve, rides, ridesById, type RideId } from "@/lib/rides";
import {
  BLACK_HOLE_POSITION,
  FLIGHT_LOOK_AT,
  FLIGHT_START_POSITION,
  planetScene,
} from "@/lib/scene";
import { EVENT_HORIZON, PULL_RADIUS } from "./BlackHole";
import { WORMHOLE_RADIUS } from "./Phenomena";
import { phenomena, wormholeLinks } from "@/content/phenomena";
import type { PlanetId } from "@/types/content";

const FORWARD = new THREE.Vector3(0, 0, 1);
const CAMERA_OFFSET = new THREE.Vector3(0, 1.5, -7.0);

export type FlightTelemetry = {
  speed: number;
  nearest: PlanetId | null;
  nearestDistance: number;
  inRange: boolean;
  /**
   * いちばん近い「まだ会っていない住民」への案内。
   * bearing は機首を0とした角度（正が右）。全員に会うと null になる。
   */
  guide: { distance: number; bearing: number } | null;
};

type FlightControlsProps = {
  active: boolean;
  reducedMotion: boolean;
  /** 探査機の位置を毎フレーム書き込む（Spacecraft が読む） */
  shipTargetRef: React.RefObject<THREE.Vector3>;
  shipQuaternionRef: React.RefObject<THREE.Quaternion>;
  /** 旋回時の機体の傾き（見た目だけ。カメラは傾けない） */
  bankRef: React.RefObject<number>;
  onTelemetry: (telemetry: FlightTelemetry) => void;
  /** 宇宙の端まで来たとき（連発しないよう間隔をあける） */
  onBoundary: () => void;
  /** しばらく止まったままのとき */
  onIdle: () => void;
  /** ブラックホールに飲まれて、どこかへ飛ばされたとき */
  onWarp: () => void;
  /** ワームホールを通り抜けたとき */
  onWormhole: () => void;
  /** すでに話しかけた住民のID */
  greeted: string[];
  /** いま乗っているアトラクション */
  riding: RideId | null;
  /** 入口に入ったとき */
  onBoard: (id: RideId) => void;
  /** 終点まで来て放り出されたとき */
  onRideEnd: () => void;
  /**
   * いまの位置から操縦を続けるか。
   * 自動航行から引き継ぐときは true。出発地点へ戻さない。
   */
  resume: boolean;
  /** パネルを開いている間は機体を止める */
  paused: boolean;
};

/**
 * 自由操縦。宇宙船を直接動かし、カメラはその後方から追従する。
 *
 * 要件定義書のMVPはオートパイロット方式だったが、
 * 「宇宙船に乗って自由に動きたい」という要望を受けて操縦モードを追加した。
 * オートパイロット（星系マップ→惑星選択）は
 * アクセシビリティ・reduced motion・スマートフォン向けにそのまま残している。
 */
export function FlightControls({
  active,
  reducedMotion,
  shipTargetRef,
  shipQuaternionRef,
  bankRef,
  onTelemetry,
  onBoundary,
  onIdle,
  onWarp,
  onWormhole,
  greeted,
  riding,
  onBoard,
  onRideEnd,
  resume,
  paused,
}: FlightControlsProps) {
  const camera = useThree((state) => state.camera);

  const position = useRef(new THREE.Vector3(...FLIGHT_START_POSITION));
  const quaternion = useRef(new THREE.Quaternion());
  const velocity = useMemo(() => new THREE.Vector3(), []);
  const smoothed = useRef({ thrust: 0, yaw: 0, pitch: 0, roll: 0 });

  const forward = useMemo(() => new THREE.Vector3(), []);
  const desiredCamera = useMemo(() => new THREE.Vector3(), []);
  const lookAt = useMemo(() => new THREE.Vector3(), []);
  const deltaRotation = useMemo(() => new THREE.Quaternion(), []);
  const euler = useMemo(() => new THREE.Euler(0, 0, 0, "YXZ"), []);
  const orienter = useMemo(() => new THREE.Object3D(), []);
  const toPlanet = useMemo(() => new THREE.Vector3(), []);
  const boundaryOffset = useMemo(() => new THREE.Vector3(), []);
  const blackHole = useMemo(
    () => new THREE.Vector3(...BLACK_HOLE_POSITION),
    [],
  );
  const pull = useMemo(() => new THREE.Vector3(), []);
  const mouth = useMemo(() => new THREE.Vector3(), []);
  /** 出た直後にまた吸い込まれないようにする待ち時間 */
  const wormholeCooldown = useRef(0);
  const wandererScratch = useMemo(() => ({ x: 0, y: 0, z: 0 }), []);
  const toVillager = useMemo(() => new THREE.Vector3(), []);
  /** コースを進んだ割合（0〜1） */
  const rideProgress = useRef(0);
  const rideTangent = useMemo(() => new THREE.Vector3(), []);
  const rideEntry = useMemo(() => new THREE.Vector3(), []);
  /** 降りた直後に、同じ入口へ吸い込まれないようにする */
  const rideCooldown = useRef(0);
  const shipRight = useMemo(() => new THREE.Vector3(), []);
  const boundaryCooldown = useRef(0);
  const idleSeconds = useRef(0);
  const idleNotified = useRef(false);
  const lastTelemetry = useRef<FlightTelemetry>({
    speed: 0,
    nearest: null,
    nearestDistance: Infinity,
    inRange: false,
    guide: null,
  });

  // 操縦モードに入るたび、機体を星系の手前に置き直す
  useEffect(() => {
    if (!active) {
      resetFlightInput();
      return;
    }
    /*
     * 自動航行から引き継ぐときは、いまいる場所と、いま見ている向きを
     * そのまま使う。ここで出発地点へ戻すと「移った」ではなく
     * 「やり直した」体験になってしまう。
     */
    if (resume) {
      position.current.copy(shipTargetRef.current);
      // カメラが見ている方向をそのまま機首の向きにする
      camera.getWorldDirection(forward);
      orienter.position.copy(position.current);
      orienter.lookAt(
        position.current.x - forward.x,
        position.current.y - forward.y,
        position.current.z - forward.z,
      );
      quaternion.current.copy(orienter.quaternion);
      velocity.set(0, 0, 0);
      smoothed.current = { thrust: 0, yaw: 0, pitch: 0, roll: 0 };
      return;
    }

    position.current.set(...FLIGHT_START_POSITION);
    /*
     * 機首（+Z）を星系の方へ向けてから始める。
     * ここを単位クォータニオンのままにすると、開始した瞬間は
     * 惑星に背を向けていて、何もない方向を見ることになってしまう。
     * lookAt は -Z を向けるので、目標を start に対して反転させて渡す。
     */
    orienter.position.copy(position.current);
    orienter.lookAt(
      position.current.x * 2 - FLIGHT_LOOK_AT[0],
      position.current.y * 2 - FLIGHT_LOOK_AT[1],
      position.current.z * 2 - FLIGHT_LOOK_AT[2],
    );
    quaternion.current.copy(orienter.quaternion);
    velocity.set(0, 0, 0);
    smoothed.current = { thrust: 0, yaw: 0, pitch: 0, roll: 0 };
    // resume は開始時の一度だけ見る。飛んでいる最中に変わっても関係ない
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, velocity, orienter, camera, forward, shipTargetRef]);

  useFrame((state, rawDelta) => {
    if (!active) return;
    const delta = Math.min(rawDelta, 0.05);
    rideCooldown.current = Math.max(rideCooldown.current - delta, 0);

    /*
     * アトラクションに乗っているあいだは、操作を受け付けずコースに沿って運ぶ。
     * 「自分では動かせない」ことがアトラクションの気持ちよさなので、
     * 途中で操縦に戻せるようにはしていない（降りるボタンだけ用意する）。
     */
    if (riding) {
      const ride = ridesById[riding];
      const curve = rideCurve(ride);
      rideProgress.current = Math.min(
        rideProgress.current + delta / ride.duration,
        1,
      );
      const t = rideProgress.current;

      curve.getPointAt(t, position.current);
      curve.getTangentAt(t, rideTangent).normalize();

      // 機首（+Z）を進行方向へ向ける
      orienter.position.copy(position.current);
      orienter.lookAt(
        position.current.x - rideTangent.x,
        position.current.y - rideTangent.y,
        position.current.z - rideTangent.z,
      );
      quaternion.current.slerp(orienter.quaternion, Math.min(delta * 6, 1));

      // 進んだぶんを速度として持たせておく。降りた瞬間に止まらないように
      velocity.copy(rideTangent).multiplyScalar(ride.exitSpeed);

      if (t >= 1) {
        rideProgress.current = 0;
        rideCooldown.current = 4;
        onRideEnd();
      }

      forward.copy(FORWARD).applyQuaternion(quaternion.current);
      desiredCamera
        .copy(CAMERA_OFFSET)
        .applyQuaternion(quaternion.current)
        .add(position.current);
      camera.position.lerp(desiredCamera, Math.min(delta * 6.5, 1));
      lookAt.copy(position.current).addScaledVector(forward, 7);
      camera.lookAt(lookAt);

      if (shipTargetRef.current) shipTargetRef.current.copy(position.current);
      if (shipQuaternionRef.current) {
        shipQuaternionRef.current.copy(quaternion.current);
      }
      if (bankRef.current !== undefined) bankRef.current = 0;
      return;
    }

    // 入力を滑らかにして、カクつきと酔いを避ける（要件 §12.3）
    const smoothing = Math.min(delta * FLIGHT.inputSmoothing, 1);
    const target = paused
      ? { thrust: 0, yaw: 0, pitch: 0, roll: 0 }
      : {
          thrust: flightInput.thrust - flightInput.brake,
          yaw: flightInput.yaw,
          pitch: flightInput.pitch,
          roll: flightInput.roll,
        };
    smoothed.current.thrust = THREE.MathUtils.lerp(
      smoothed.current.thrust,
      target.thrust,
      smoothing,
    );
    smoothed.current.yaw = THREE.MathUtils.lerp(
      smoothed.current.yaw,
      target.yaw,
      smoothing,
    );
    smoothed.current.pitch = THREE.MathUtils.lerp(
      smoothed.current.pitch,
      target.pitch,
      smoothing,
    );
    smoothed.current.roll = THREE.MathUtils.lerp(
      smoothed.current.roll,
      target.roll,
      smoothing,
    );

    // 機体の姿勢（ローカル軸で回す）
    const turnScale = reducedMotion ? 0.55 : 1;
    euler.set(
      smoothed.current.pitch * FLIGHT.turnSpeed * turnScale * delta,
      smoothed.current.yaw * FLIGHT.turnSpeed * turnScale * delta,
      smoothed.current.roll * FLIGHT.rollSpeed * turnScale * delta,
    );
    deltaRotation.setFromEuler(euler);
    quaternion.current.multiply(deltaRotation).normalize();

    forward.copy(FORWARD).applyQuaternion(quaternion.current);

    const boost = flightInput.boost && !paused;
    const acceleration =
      FLIGHT.acceleration * (boost ? FLIGHT.boostMultiplier : 1);
    velocity.addScaledVector(forward, smoothed.current.thrust * acceleration * delta);

    // 減衰（指数）。フレームレートに依存しない形にする
    velocity.multiplyScalar(Math.pow(FLIGHT.drag, delta));

    const maxSpeed = boost ? FLIGHT.boostMaxSpeed : FLIGHT.maxSpeed;
    if (velocity.length() > maxSpeed) velocity.setLength(maxSpeed);

    position.current.addScaledVector(velocity, delta);

    // 惑星にめり込まないよう、表面の手前で滑らせる
    for (const id of planetOrder) {
      const config = planetScene[id];
      toPlanet.set(
        position.current.x - config.position[0],
        position.current.y - config.position[1],
        position.current.z - config.position[2],
      );
      const minDistance = config.radius * 1.45;
      const distance = toPlanet.length();
      if (distance < minDistance && distance > 0.001) {
        toPlanet.multiplyScalar(minDistance / distance);
        position.current.set(
          config.position[0] + toPlanet.x,
          config.position[1] + toPlanet.y,
          config.position[2] + toPlanet.z,
        );
        // 惑星へ向かう速度成分だけ取り除く
        const normal = toPlanet.normalize();
        const inward = velocity.dot(normal);
        if (inward < 0) velocity.addScaledVector(normal, -inward);
      }
    }

    /*
     * ワームホール。片方の口に入ると、もう片方から出る。
     * 出た直後は少しのあいだ無効にしておかないと、
     * 反対側の口とのあいだで往復し続けてしまう。
     */
    wormholeCooldown.current = Math.max(wormholeCooldown.current - delta, 0);
    if (wormholeCooldown.current <= 0) {
      for (const id of ["wormhole-a", "wormhole-b"] as const) {
        mouth.set(...phenomena[id].position);
        if (position.current.distanceTo(mouth) < WORMHOLE_RADIUS) {
          const exit = phenomena[wormholeLinks[id]];
          // 出口の少し手前に置き、勢いはそのまま残す
          position.current.set(...exit.position);
          position.current.z += 14;
          wormholeCooldown.current = 3;
          onWormhole();
          break;
        }
      }
    }

    /*
     * ブラックホール。近づくと引き寄せられ、いちばん内側まで入ると
     * 星系のどこかへ飛ばされる。閉じ込められる場所にはしない。
     */
    pull.subVectors(blackHole, position.current);
    const holeDistance = pull.length();
    if (holeDistance < PULL_RADIUS && holeDistance > 0.001) {
      const strength =
        (1 - holeDistance / PULL_RADIUS) ** 2 * 34 * delta;
      velocity.addScaledVector(pull.normalize(), strength);

      if (holeDistance < EVENT_HORIZON) {
        // 反対側の適当な場所へ放り出す
        const angle = Math.random() * Math.PI * 2;
        position.current.set(
          Math.cos(angle) * 70,
          (Math.random() - 0.5) * 40,
          -30 + Math.sin(angle) * 70,
        );
        velocity.multiplyScalar(0.15);
        onWarp();
      }
    }

    // アトラクションの入口を通ると、そのまま乗ることになる
    if (rideCooldown.current <= 0) {
      for (const ride of rides) {
        rideEntry.set(...ride.path[0]);
        if (position.current.distanceTo(rideEntry) < ride.entryRadius) {
          rideProgress.current = 0;
          onBoard(ride.id);
          break;
        }
      }
    }

    // 大きな漂流天体にも、惑星と同じようにぶつかる
    const time = state.clock.getElapsedTime();
    for (const wanderer of wanderers) {
      wandererPosition(wanderer, time, wandererScratch);
      toPlanet.set(
        position.current.x - wandererScratch.x,
        position.current.y - wandererScratch.y,
        position.current.z - wandererScratch.z,
      );
      const minDistance = wanderer.radius * 1.2;
      const distance = toPlanet.length();
      if (distance < minDistance && distance > 0.001) {
        toPlanet.multiplyScalar(minDistance / distance);
        position.current.set(
          wandererScratch.x + toPlanet.x,
          wandererScratch.y + toPlanet.y,
          wandererScratch.z + toPlanet.z,
        );
        const normal = toPlanet.normalize();
        const inward = velocity.dot(normal);
        if (inward < 0) velocity.addScaledVector(normal, -inward);
      }
    }

    // 宇宙の外周では静かに引き戻す
    boundaryOffset.set(
      position.current.x - FLIGHT.boundaryCenter[0],
      position.current.y - FLIGHT.boundaryCenter[1],
      position.current.z - FLIGHT.boundaryCenter[2],
    );
    const fromCenter = boundaryOffset.length();
    if (fromCenter > FLIGHT.boundaryRadius) {
      const overshoot = fromCenter - FLIGHT.boundaryRadius;
      position.current.addScaledVector(
        boundaryOffset.normalize(),
        -Math.min(overshoot, overshoot * 2.2 * delta + 0.02),
      );
      velocity.multiplyScalar(0.92);
      if (boundaryCooldown.current <= 0) {
        boundaryCooldown.current = 16;
        onBoundary();
      }
    }
    boundaryCooldown.current = Math.max(boundaryCooldown.current - delta, 0);

    // カメラは機体の後方から追従する（映画的な第三者視点・要件 §12.1）
    desiredCamera
      .copy(CAMERA_OFFSET)
      .applyQuaternion(quaternion.current)
      .add(position.current);
    const follow = reducedMotion ? 1 : Math.min(delta * 6.5, 1);
    camera.position.lerp(desiredCamera, follow);
    lookAt.copy(position.current).addScaledVector(forward, 7);
    camera.lookAt(lookAt);

    if (shipTargetRef.current) shipTargetRef.current.copy(position.current);
    if (shipQuaternionRef.current) {
      shipQuaternionRef.current.copy(quaternion.current);
    }
    /*
     * 旋回に合わせて機体だけを傾ける。
     * カメラを傾けないのは、要件 §12.3（急激なロールをしない）を守るため。
     * 傾くのが機体だけでも、飛んでいる感覚は十分に出る。
     */
    if (bankRef.current !== undefined) {
      bankRef.current = -smoothed.current.yaw * 0.6;
    }

    // 近くの惑星を調べ、値が変わったときだけ React に伝える
    let nearest: PlanetId | null = null;
    let nearestDistance = Infinity;
    for (const id of planetOrder) {
      const config = planetScene[id];
      const distance = position.current.distanceTo(
        toPlanet.set(...config.position),
      );
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = id;
      }
    }
    const inRange =
      nearest !== null &&
      nearestDistance <
        planetScene[nearest].radius * FLIGHT.dockDistanceFactor + 2.5;
    const speed = velocity.length();

    // ずっと止まったままなら、一度だけ声をかける
    if (speed < 0.8 && smoothed.current.thrust < 0.05) {
      idleSeconds.current += delta;
      if (idleSeconds.current > 26 && !idleNotified.current) {
        idleNotified.current = true;
        onIdle();
      }
    } else if (speed > 2) {
      idleSeconds.current = 0;
      idleNotified.current = false;
    }

    /*
     * まだ会っていない住民のうち、いちばん近い人を探す。
     * 名前は出さず、距離と向きだけを渡す。
     * 「あっちに誰かいる」までは教えるが、誰かは行ってみないと分からない。
     */
    let guide: FlightTelemetry["guide"] = null;
    let guideDistance = Infinity;
    for (const villager of villagers) {
      if (greeted.includes(villager.id)) continue;
      toVillager.set(...villager.position).sub(position.current);
      const villagerDistance = toVillager.length();
      if (villagerDistance < guideDistance) {
        guideDistance = villagerDistance;
        // 機首を0とした左右の角度を出す
        shipRight.set(1, 0, 0).applyQuaternion(quaternion.current);
        const ahead = toVillager.dot(forward);
        const side = toVillager.dot(shipRight);
        guide = {
          distance: villagerDistance,
          bearing: Math.atan2(side, ahead),
        };
      }
    }

    const previous = lastTelemetry.current;
    if (
      previous.nearest !== nearest ||
      previous.inRange !== inRange ||
      Math.abs(previous.speed - speed) > 0.6 ||
      Math.abs(previous.nearestDistance - nearestDistance) > 1.5 ||
      Math.abs((previous.guide?.distance ?? 0) - (guide?.distance ?? 0)) > 2 ||
      Math.abs((previous.guide?.bearing ?? 0) - (guide?.bearing ?? 0)) > 0.12 ||
      (previous.guide === null) !== (guide === null)
    ) {
      const telemetry = { speed, nearest, nearestDistance, inRange, guide };
      lastTelemetry.current = telemetry;
      onTelemetry(telemetry);
    }
  });

  return null;
}
