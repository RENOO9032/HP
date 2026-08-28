"use client";

import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { townGagCopy, type TownGagId } from "@/content/townGags";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/content";

/**
 * 街のあちこちで、勝手に起きていること。
 *
 * どれも意味はない。誰かを紹介したり、何かを説明したりはしない。
 * 通りかかった人が「何やってるんだ」と思うだけのために置いてある。
 * 話しかけることもできない（クリック判定を持たせていない）。
 * ただし、近づくと解説札だけは出る。博物館のキャプションのつもり。
 */

/** 札が見えはじめる距離 */
const LABEL_NEAR = 22;
const LABEL_FAR = 58;

/**
 * 近づいたときだけ出る解説札。
 * 触れないものなので、ボタンではなく、ただの文字として置く。
 */
function GagLabel({
  id,
  locale,
  height = 1.6,
}: {
  id: TownGagId;
  locale: Locale;
  height?: number;
}) {
  const camera = useThree((state) => state.camera);
  const ref = useRef<HTMLDivElement>(null);
  const world = useRef(new THREE.Vector3());
  const anchor = useRef<THREE.Group>(null);
  const copy = townGagCopy[id];

  useFrame(() => {
    if (!ref.current || !anchor.current) return;
    anchor.current.getWorldPosition(world.current);
    const distance = camera.position.distanceTo(world.current);
    const visibility = 1 - THREE.MathUtils.smoothstep(distance, LABEL_NEAR, LABEL_FAR);
    ref.current.style.opacity = `${visibility}`;
  });

  return (
    <group ref={anchor}>
      <Html
        center
        position={[0, height, 0]}
        zIndexRange={[9, 0]}
        style={{ pointerEvents: "none", userSelect: "none" }}
      >
        <div
          ref={ref}
          style={{ opacity: 0, transition: "opacity 160ms" }}
          className="w-[220px] rounded-xl border border-white/12 bg-space/85 px-3 py-2 text-center backdrop-blur-md"
        >
          <p className="font-display text-[10px] font-bold tracking-[0.14em] text-starlight">
            {t(copy.name, locale)}
          </p>
          <p className="mt-1 text-[10px] leading-4 text-lunar">
            {t(copy.description, locale)}
          </p>
        </div>
      </Html>
    </group>
  );
}

/** 無重力へ飛び出して、街を周回している掃除ロボット */
function Roomba({ locale }: { locale: Locale }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const group = ref.current;
    if (!group) return;
    const angle = time * 0.09;
    group.position.set(
      30 + Math.cos(angle) * 26,
      2 + Math.sin(angle * 1.7) * 5,
      26 + Math.sin(angle) * 26,
    );
    group.rotation.y += 0.03;
    group.rotation.z = Math.sin(time * 0.7) * 0.3;
  });

  return (
    <group ref={ref}>
      <mesh raycast={() => null}>
        <cylinderGeometry args={[0.55, 0.55, 0.18, 20]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.11, 0]} raycast={() => null}>
        <cylinderGeometry args={[0.18, 0.18, 0.06, 12]} />
        <meshStandardMaterial
          color="#22D3EE"
          emissive="#22D3EE"
          emissiveIntensity={1.2}
        />
      </mesh>
      <GagLabel id="roomba" locale={locale} />
    </group>
  );
}

/** 何度も駐車をやり直している小型宇宙船 */
function ParkingShip({ locale }: { locale: Locale }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const group = ref.current;
    if (!group) return;
    // 前に出て、下がって、少し角度を変えて、また前に出る
    const cycle = (time * 0.28) % 4;
    const forward = cycle < 2 ? cycle : 4 - cycle;
    group.position.set(21 + forward * 1.6, -3, 39 - forward * 0.5);
    group.rotation.y = -0.5 + Math.sin(time * 0.28) * 0.35;
  });

  return (
    <group ref={ref}>
      <mesh rotation={[0, 0, Math.PI / 2]} raycast={() => null}>
        <capsuleGeometry args={[0.3, 0.9, 6, 12]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[-0.85, 0, 0]} raycast={() => null}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshBasicMaterial color="#FB7185" />
      </mesh>
      {/* 駐車枠 */}
      <mesh position={[2.6, 0, 0]} rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[1.5, 1.7, 4]} />
        <meshBasicMaterial color="#FCD34D" transparent opacity={0.4} side={THREE.DoubleSide} />
      </mesh>
      <GagLabel id="parking" locale={locale} height={2} />
    </group>
  );
}

/** 飲み物ではなくヘルメットが出てくる自動販売機の、出てきたヘルメット */
function HelmetSpill({ locale }: { locale: Locale }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    ref.current?.children.forEach((child, index) => {
      const phase = (time * 0.12 + index * 0.25) % 1;
      child.position.set(
        26 + phase * 5,
        -13 + Math.sin(phase * 3 + index) * 1.6,
        76 + phase * 3,
      );
      child.rotation.x = phase * 4;
      child.rotation.y = phase * 3;
    });
  });

  return (
    <>
      <group position={[26, -12, 78]}>
        <GagLabel id="helmets" locale={locale} height={2.6} />
      </group>
    <group ref={ref}>
      {[0, 1, 2, 3].map((index) => (
        <mesh key={index} raycast={() => null}>
          <sphereGeometry args={[0.34, 14, 12]} />
          <meshStandardMaterial
            color="#F8FAFC"
            metalness={0.3}
            roughness={0.3}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}
    </group>
    </>
  );
}

/** 惑星の環を物干し竿に使っている人がいる */
function Laundry({ locale }: { locale: Locale }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    ref.current?.children.forEach((child, index) => {
      // 洗濯物は乾かない。ただ揺れている
      child.rotation.z = Math.sin(time * 0.8 + index) * 0.4;
    });
  });

  return (
    <group ref={ref} position={[70, 16, -86]}>
      {[0, 1, 2, 3].map((index) => {
        const angle = (index / 4) * Math.PI * 0.6 - 0.3;
        const radius = 6.2;
        return (
          <mesh
            key={index}
            position={[
              Math.cos(angle) * radius,
              Math.sin(angle) * radius * 0.4,
              0,
            ]}
            raycast={() => null}
          >
            <boxGeometry args={[0.7, 0.9, 0.04]} />
            <meshStandardMaterial
              color={["#F8FAFC", "#FCA5A5", "#93C5FD", "#FDE68A"][index]}
              roughness={0.95}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
      <GagLabel id="laundry" locale={locale} height={6} />
    </group>
  );
}

/** 落とした帽子が、そのまま衛星になっている */
function HatSatellite({ locale }: { locale: Locale }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const group = ref.current;
    if (!group) return;
    const angle = time * 0.16;
    group.position.set(
      34 + Math.cos(angle) * 9,
      4 + Math.sin(angle * 0.6) * 2,
      20 + Math.sin(angle) * 9,
    );
    group.rotation.x += 0.02;
    group.rotation.z += 0.014;
  });

  return (
    <group ref={ref}>
      <mesh raycast={() => null}>
        <cylinderGeometry args={[0.26, 0.3, 0.3, 14]} />
        <meshStandardMaterial color="#F472B6" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.16, 0]} raycast={() => null}>
        <cylinderGeometry args={[0.5, 0.5, 0.05, 16]} />
        <meshStandardMaterial color="#F472B6" roughness={0.9} />
      </mesh>
      <GagLabel id="hat" locale={locale} height={1.2} />
    </group>
  );
}

/** 同じ家のまわりを、永遠に回り続けている宅配ロボット */
function DeliveryLoop({ locale }: { locale: Locale }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const group = ref.current;
    if (!group) return;
    const angle = time * 0.42;
    group.position.set(
      50 + Math.cos(angle) * 4.2,
      7.4,
      2 + Math.sin(angle) * 4.2,
    );
    group.rotation.y = -angle;
  });

  return (
    <group ref={ref}>
      <mesh raycast={() => null}>
        <boxGeometry args={[0.5, 0.6, 0.5]} />
        <meshStandardMaterial color="#FB923C" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.42, 0]} raycast={() => null}>
        <boxGeometry args={[0.36, 0.26, 0.36]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.8} />
      </mesh>
      <GagLabel id="delivery" locale={locale} height={1.3} />
    </group>
  );
}

/** 水やりをしているが、水滴だけが浮いて植物に届かない */
function WateringMiss({ locale }: { locale: Locale }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    ref.current?.children.forEach((child, index) => {
      const phase = (time * 0.3 + index * 0.18) % 1;
      // 出たところから、まっすぐ横へ逃げていく
      child.position.set(0.4 + phase * 2.4, 0.5 + Math.sin(phase * 2) * 0.3, phase * 0.6);
      child.scale.setScalar(0.9 - phase * 0.3);
    });
  });

  return (
    <group position={[16, -12, 26]}>
      {/* 植木鉢 */}
      <mesh raycast={() => null}>
        <cylinderGeometry args={[0.4, 0.32, 0.5, 12]} />
        <meshStandardMaterial color="#B45309" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.55, 0]} raycast={() => null}>
        <coneGeometry args={[0.3, 0.8, 6]} />
        <meshStandardMaterial color="#4ADE80" roughness={0.85} flatShading />
      </mesh>
      {/* 届かない水 */}
      <group ref={ref}>
        {[0, 1, 2, 3, 4].map((index) => (
          <mesh key={index} raycast={() => null}>
            <sphereGeometry args={[0.09, 10, 8]} />
            <meshStandardMaterial
              color="#7DD3FC"
              transparent
              opacity={0.75}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>
      <GagLabel id="watering" locale={locale} height={2.2} />
    </group>
  );
}

/** ベンチに座ろうとして、低重力で飛び越えてしまう */
function BenchOvershoot({ locale }: { locale: Locale }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const group = ref.current;
    if (!group) return;
    // 6秒に1回、座ろうとして飛び越える
    const phase = (time % 6) / 6;
    const jump = phase < 0.45 ? Math.sin(phase / 0.45 * Math.PI) : 0;
    group.position.set(
      40 - 1.4 + (phase < 0.45 ? (phase / 0.45) * 3.2 : 3.2),
      -8.6 + jump * 2.2,
      41,
    );
    group.rotation.x = jump * 0.8;
  });

  return (
    <>
      {/* ベンチ */}
      <group position={[40, -9.2, 41]}>
        <mesh raycast={() => null}>
          <boxGeometry args={[2.2, 0.14, 0.7]} />
          <meshStandardMaterial color="#A16207" roughness={0.9} />
        </mesh>
        {[-0.9, 0.9].map((x) => (
          <mesh key={x} position={[x, -0.3, 0]} raycast={() => null}>
            <boxGeometry args={[0.14, 0.5, 0.6]} />
            <meshStandardMaterial color="#78716C" roughness={0.9} />
          </mesh>
        ))}
      </group>
      {/* 飛び越えている人 */}
      <group ref={ref}>
        <mesh raycast={() => null}>
          <sphereGeometry args={[0.55, 18, 14]} />
          <meshStandardMaterial color="#5EEAD4" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.6, 0]} raycast={() => null}>
          <cylinderGeometry args={[0.02, 0.03, 0.4, 6]} />
          <meshStandardMaterial color="#5EEAD4" />
        </mesh>
      </group>
      <group position={[40, -9.2, 41]}>
        <GagLabel id="bench" locale={locale} height={2.4} />
      </group>
    </>
  );
}

/** 浮いているコップを、いつまでも追いかけている */
function CupChase({ locale }: { locale: Locale }) {
  const cupRef = useRef<THREE.Mesh>(null);
  const chaserRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const angle = time * 0.35;
    const cupX = 12 + Math.cos(angle) * 5;
    const cupY = -6 + Math.sin(angle * 1.4) * 1.6;
    const cupZ = 46 + Math.sin(angle) * 5;
    cupRef.current?.position.set(cupX, cupY, cupZ);
    cupRef.current?.rotation.set(time, time * 0.6, 0);

    // 追う側は、いつも少しだけ遅れている
    const lag = angle - 0.55;
    chaserRef.current?.position.set(
      12 + Math.cos(lag) * 5,
      -6 + Math.sin(lag * 1.4) * 1.6,
      46 + Math.sin(lag) * 5,
    );
  });

  return (
    <>
      <mesh ref={cupRef} raycast={() => null}>
        <cylinderGeometry args={[0.16, 0.12, 0.3, 12]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
      </mesh>
      <group ref={chaserRef}>
        <mesh raycast={() => null}>
          <sphereGeometry args={[0.6, 18, 14]} />
          <meshStandardMaterial color="#FCD34D" roughness={0.6} />
        </mesh>
        {/* 伸ばした手 */}
        <mesh position={[0.5, 0.1, 0.35]} rotation={[0, 0, -0.5]} raycast={() => null}>
          <capsuleGeometry args={[0.08, 0.4, 6, 10]} />
          <meshStandardMaterial color="#FCD34D" roughness={0.6} />
        </mesh>
        <GagLabel id="cup" locale={locale} height={1.5} />
      </group>
    </>
  );
}

export function TownGags({ locale }: { locale: Locale }) {
  return (
    <group>
      <Roomba locale={locale} />
      <ParkingShip locale={locale} />
      <HelmetSpill locale={locale} />
      <Laundry locale={locale} />
      <HatSatellite locale={locale} />
      <DeliveryLoop locale={locale} />
      <WateringMiss locale={locale} />
      <BenchOvershoot locale={locale} />
      <CupChase locale={locale} />
    </group>
  );
}
