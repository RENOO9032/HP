"use client";

import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { shopCopy, shopPosition } from "@/content/shipShop";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/content";

/** 看板が出て、入れるようになる距離 */
const NEAR = 46;
const FADE = 120;

/**
 * 宇宙船のドック。
 * 出発地点のすぐ近くに置いて、早い段階で見つかるようにしている。
 * 中身（改造画面）はHTMLのパネルで開く。
 */
export function ShopPlanet({
  locale,
  onOpen,
  onHover,
}: {
  locale: Locale;
  onOpen: () => void;
  onHover: (hovering: boolean) => void;
}) {
  const camera = useThree((state) => state.camera);
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Group>(null);
  const signRef = useRef<HTMLDivElement>(null);
  const clock = useRef(0);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    clock.current += delta;

    const group = groupRef.current;
    if (group) {
      group.rotation.y += delta * 0.08;
      group.position.y = shopPosition[1] + Math.sin(clock.current * 0.5) * 0.4;
    }
    if (ringRef.current) ringRef.current.rotation.z += delta * 0.5;

    if (signRef.current) {
      const distance = camera.position.distanceTo(
        new THREE.Vector3(...shopPosition),
      );
      const visibility = 1 - THREE.MathUtils.smoothstep(distance, NEAR, FADE);
      signRef.current.style.opacity = `${visibility}`;
      signRef.current.style.pointerEvents = visibility > 0.5 ? "auto" : "none";
    }
  });

  const handlers = {
    onPointerDown: (event: { stopPropagation: () => void }) => {
      event.stopPropagation();
      onOpen();
    },
    onPointerOver: (event: { stopPropagation: () => void }) => {
      event.stopPropagation();
      onHover(true);
    },
    onPointerOut: () => onHover(false),
  };

  return (
    <group ref={groupRef} position={shopPosition}>
      <Html
        center
        position={[0, 7.4, 0]}
        zIndexRange={[11, 0]}
        style={{ userSelect: "none" }}
      >
        <div ref={signRef} style={{ opacity: 0, transition: "opacity 140ms" }}>
          <button
            type="button"
            onClick={onOpen}
            onPointerOver={() => onHover(true)}
            onPointerOut={() => onHover(false)}
            className="flex items-center gap-2 rounded-full border-2 border-solar bg-space/80 px-4 py-1.5 font-display text-[11px] font-bold tracking-[0.12em] whitespace-nowrap text-solar backdrop-blur-sm transition-transform duration-200 hover:scale-110"
            style={{ boxShadow: "0 0 22px rgba(251,191,36,0.4)" }}
          >
            <span aria-hidden="true">🛠</span>
            {t(shopCopy.sign, locale)}
          </button>
        </div>
      </Html>

      {/* 押しやすいように広めの当たり判定 */}
      <mesh {...handlers}>
        <sphereGeometry args={[6.6, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* 本体は小さな工場のような形 */}
      <mesh raycast={() => null}>
        <icosahedronGeometry args={[4.2, 1]} />
        <meshStandardMaterial
          color="#B45309"
          flatShading
          roughness={0.75}
          metalness={0.2}
        />
      </mesh>

      {/* 上に載ったドーム（格納庫） */}
      <mesh position={[0, 3.4, 0]} raycast={() => null}>
        <sphereGeometry args={[1.9, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#FCD34D"
          roughness={0.35}
          metalness={0.4}
          emissive="#FBBF24"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* 入口の光 */}
      <mesh position={[0, 3.2, 1.6]} rotation={[0.3, 0, 0]} raycast={() => null}>
        <planeGeometry args={[1.5, 0.9]} />
        <meshBasicMaterial color="#FEF3C7" transparent opacity={0.85} />
      </mesh>

      {/* まわりを回る作業リング */}
      <group ref={ringRef} rotation={[Math.PI / 2.2, 0, 0]}>
        <mesh raycast={() => null}>
          <torusGeometry args={[6.2, 0.14, 8, 60]} />
          <meshStandardMaterial
            color="#FBBF24"
            emissive="#FBBF24"
            emissiveIntensity={1.1}
            metalness={0.6}
            roughness={0.4}
          />
        </mesh>
        {[0, 1, 2, 3].map((index) => {
          const angle = (index / 4) * Math.PI * 2;
          return (
            <mesh
              key={index}
              position={[Math.cos(angle) * 6.2, Math.sin(angle) * 6.2, 0]}
              raycast={() => null}
            >
              <boxGeometry args={[0.5, 0.5, 0.5]} />
              <meshStandardMaterial color="#E2E8F0" metalness={0.7} roughness={0.35} />
            </mesh>
          );
        })}
      </group>

      <pointLight color="#FBBF24" intensity={5} distance={26} decay={2} />
    </group>
  );
}
