"use client";

import { Trail } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { ShipStyle } from "@/content/shipShop";

/**
 * 小型探査機。要件 §12.1 に従い、キャラクター的・玩具的にならないよう
 * 円錐・円筒・トーラスだけで構成した無機質な形にしている。
 * 機首は +Z 方向。
 */
export function Spacecraft({
  style,
  targetRef,
  orientationRef,
  bankRef,
  piloted,
  reducedMotion,
  traveling,
  onSelect,
  onHover,
}: {
  /** ドックで選んだ見た目 */
  style: ShipStyle;
  /** 目的地。オートパイロット時は TravelCamera が毎フレーム書き込む */
  targetRef: React.RefObject<THREE.Vector3>;
  /** 自由操縦時の機体姿勢 */
  orientationRef: React.RefObject<THREE.Quaternion>;
  /** 旋回時の傾き（rad） */
  bankRef: React.RefObject<number>;
  /** 自由操縦中は位置・姿勢をそのまま反映する */
  piloted: boolean;
  reducedMotion: boolean;
  traveling: boolean;
  onSelect: () => void;
  onHover: (hovering: boolean) => void;
}) {
  const shipRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const glowRef2 = useRef<THREE.Mesh>(null);
  const previous = useMemo(() => new THREE.Vector3(), []);
  const desired = useMemo(() => new THREE.Vector3(), []);
  const velocity = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  const orienter = useMemo(() => new THREE.Object3D(), []);
  const clock = useRef(0);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    clock.current += delta;
    const ship = shipRef.current;
    if (!ship) return;

    previous.copy(ship.position);

    if (piloted) {
      // 操縦中は物理計算側の値をそのまま使う
      ship.position.copy(targetRef.current);
      ship.quaternion.copy(orientationRef.current);
      ship.rotateZ(bankRef.current ?? 0);
    } else {
      desired.copy(targetRef.current);
      if (!reducedMotion) {
        desired.y += Math.sin(clock.current * 0.9) * 0.12;
        desired.x += Math.cos(clock.current * 0.6) * 0.08;
      }
      const smoothing = reducedMotion ? 1 : 1 - Math.pow(0.0025, delta);
      ship.position.lerp(desired, smoothing);

      velocity.subVectors(ship.position, previous);
      if (velocity.lengthSq() > 1e-7) {
        // 機首(+Z)を進行方向へ向ける
        lookTarget.copy(ship.position).sub(velocity);
        orienter.position.copy(ship.position);
        orienter.lookAt(lookTarget);
        ship.quaternion.slerp(orienter.quaternion, reducedMotion ? 1 : 0.12);
      }
    }

    const speed = piloted
      ? previous.distanceTo(ship.position) / Math.max(delta, 0.0001)
      : previous.distanceTo(ship.position) * 22;
    const normalized = piloted ? Math.min(speed / 26, 1) : Math.min(speed, 1);
    const scale = 0.7 + normalized * 1.15 + (traveling ? 0.35 : 0);
    glowRef.current?.scale.set(1, 1, scale);
    if (glowRef2.current) {
      const material = glowRef2.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.25 + normalized * 0.55;
    }
  });

  const body = (
    <group
      ref={shipRef}
      onPointerDown={(event) => {
        event.stopPropagation();
        onSelect();
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        onHover(true);
      }}
      onPointerOut={() => onHover(false)}
    >
      {/* 機首 */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.36]}>
        <coneGeometry args={[0.085, 0.4, 24]} />
        <meshStandardMaterial
          color={style.hull}
          metalness={0.9}
          roughness={0.22}
          envMapIntensity={1.2}
        />
      </mesh>
      {/* 胴体 */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.085, 0.105, 0.56, 24]} />
        <meshStandardMaterial color={style.hull} metalness={0.95} roughness={0.34} />
      </mesh>
      {/* 胴体の帯 */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.1]}>
        <cylinderGeometry args={[0.092, 0.092, 0.06, 24]} />
        <meshStandardMaterial
          color="#0F172A"
          metalness={0.6}
          roughness={0.5}
        />
      </mesh>
      {/* もよう */}
      {style.pattern === "stripe"
        ? [-0.12, 0.06].map((z) => (
            <mesh key={z} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, z]}>
              <cylinderGeometry args={[0.088, 0.088, 0.05, 20]} />
              <meshStandardMaterial color={style.accent} roughness={0.5} />
            </mesh>
          ))
        : null}
      {style.pattern === "dot"
        ? [
            [0.07, 0.05, 0.02],
            [-0.06, 0.06, -0.1],
            [0.05, -0.06, -0.05],
            [-0.07, -0.04, 0.08],
          ].map((offset, index) => (
            <mesh key={index} position={offset as [number, number, number]}>
              <sphereGeometry args={[0.028, 10, 10]} />
              <meshStandardMaterial color={style.accent} roughness={0.5} />
            </mesh>
          ))
        : null}

      {/* 観測リング */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.04]}>
        <torusGeometry args={[0.21, 0.014, 12, 56]} />
        <meshStandardMaterial
          color={style.accent}
          emissive={style.accent}
          emissiveIntensity={2.4}
          metalness={0.3}
          roughness={0.35}
        />
      </mesh>
      {/* つばさ。ドックで選んだ形になる */}
      {style.wings === "panel"
        ? [-1, 1].map((side) => (
            <group key={side}>
              <mesh position={[side * 0.16, 0, -0.06]}>
                <boxGeometry args={[0.13, 0.01, 0.014]} />
                <meshStandardMaterial color="#64748B" metalness={0.8} roughness={0.4} />
              </mesh>
              <mesh position={[side * 0.34, 0, -0.06]}>
                <boxGeometry args={[0.38, 0.012, 0.21]} />
                <meshStandardMaterial
                  color="#111C31"
                  metalness={0.55}
                  roughness={0.35}
                  emissive={style.accent}
                  emissiveIntensity={0.12}
                />
              </mesh>
            </group>
          ))
        : null}

      {style.wings === "delta"
        ? [-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * 0.24, 0, -0.14]}
              rotation={[Math.PI / 2, 0, side * -0.6]}
            >
              <coneGeometry args={[0.1, 0.46, 3]} />
              <meshStandardMaterial
                color={style.hull}
                metalness={0.7}
                roughness={0.35}
                flatShading
              />
            </mesh>
          ))
        : null}

      {style.wings === "ring" ? (
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.12]}>
          <torusGeometry args={[0.34, 0.022, 10, 40]} />
          <meshStandardMaterial
            color={style.hull}
            metalness={0.75}
            roughness={0.32}
          />
        </mesh>
      ) : null}

      {/* アンテナ */}
      <mesh position={[0, 0.12, -0.1]} rotation={[0.5, 0, 0]}>
        <cylinderGeometry args={[0.005, 0.005, 0.22, 6]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* ドックで付けた飾り。性能には一切関係がない */}
      {style.decoration === "antenna" ? (
        <group position={[0, 0.14, -0.08]}>
          <mesh rotation={[0.35, 0, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.34, 6]} />
            <meshStandardMaterial color={style.hull} metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.2, -0.06]}>
            <sphereGeometry args={[0.032, 10, 10]} />
            <meshStandardMaterial
              color={style.accent}
              emissive={style.accent}
              emissiveIntensity={2.6}
            />
          </mesh>
        </group>
      ) : null}

      {style.decoration === "ribbon" ? (
        <group position={[0, 0.12, 0.02]} rotation={[0, 0, 0.2]}>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.07, 0.03, 0]} rotation={[0, 0, side * 0.7]}>
              <coneGeometry args={[0.055, 0.11, 3]} />
              <meshStandardMaterial color={style.accent} roughness={0.5} />
            </mesh>
          ))}
          <mesh>
            <sphereGeometry args={[0.028, 10, 10]} />
            <meshStandardMaterial color={style.accent} roughness={0.4} />
          </mesh>
        </group>
      ) : null}

      {style.decoration === "horn" ? (
        <mesh position={[0, 0.14, 0.1]} rotation={[-0.25, 0, 0]}>
          <coneGeometry args={[0.038, 0.19, 10]} />
          <meshStandardMaterial
            color={style.accent}
            emissive={style.accent}
            emissiveIntensity={0.6}
            roughness={0.4}
          />
        </mesh>
      ) : null}

      {style.decoration === "star" ? (
        <mesh position={[0, 0.22, -0.02]} rotation={[0, 0, 0.3]}>
          <octahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial
            color={style.accent}
            emissive={style.accent}
            emissiveIntensity={2.4}
            flatShading
          />
        </mesh>
      ) : null}

      {/* 推進光 */}
      <mesh ref={glowRef} position={[0, 0, -0.42]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.062, 0.42, 16, 1, true]} />
        <meshBasicMaterial
          color={style.accent}
          transparent
          opacity={0.55}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={glowRef2} position={[0, 0, -0.3]}>
        <sphereGeometry args={[0.065, 16, 16]} />
        <meshBasicMaterial color={style.accent} transparent opacity={0.5} />
      </mesh>
      <pointLight color={style.accent} intensity={3} distance={5} decay={2} />
    </group>
  );

  if (reducedMotion || style.trail === "none") return body;

  return (
    <Trail
      /*
       * 自動航行と自由操縦を切り替えると機体の位置が飛ぶ。
       * 航跡はその2点を結んでしまい、画面を横切る1本の線になる。
       * モードごとに作り直して、履歴を持ち越さないようにする。
       */
      key={piloted ? "piloted" : "auto"}
      width={style.trail === "wide" ? 4.4 : 2.2}
      length={7}
      color={style.accent}
      attenuation={(value) => value * value}
      decay={1.6}
    >
      {body}
    </Trail>
  );
}
