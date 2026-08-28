"use client";

import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { BLACK_HOLE_POSITION } from "@/lib/scene";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/content";

/** ここから内側では、引き寄せる力が働く */
export const PULL_RADIUS = 62;
/** ここまで入ると、どこかへ飛ばされる */
export const EVENT_HORIZON = 9;
/** 名前が見えるようになる距離 */
const NEAR = 150;

/**
 * ブラックホール。
 *
 * 近づくと機体が引き寄せられ、いちばん内側まで入ると
 * 星系のどこかへ飛ばされる（FlightControls 側で処理する）。
 * 戻れなくなる場所ではなく、ちょっとした乗り物として置いている。
 */
export function BlackHole({
  locale,
  reducedMotion,
}: {
  locale: Locale;
  reducedMotion: boolean;
}) {
  const camera = useThree((state) => state.camera);
  const diskRef = useRef<THREE.Mesh>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const clock = useRef(0);

  const diskMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec3 vLocal;
          void main() {
            vLocal = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          varying vec3 vLocal;

          void main() {
            float r = length(vLocal.xy);
            float t = clamp((r - 11.0) / 26.0, 0.0, 1.0);

            // 内側ほど速く回る＝渦になる
            float angle = atan(vLocal.y, vLocal.x);
            float swirl = angle + uTime * (1.6 / (0.25 + t));
            float bands = 0.5 + 0.5 * sin(swirl * 5.0);

            float edge = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.72, t);
            // 内側は白く、外側は橙へ
            vec3 color = mix(vec3(1.0, 0.96, 0.85), vec3(1.0, 0.45, 0.12), t);
            float alpha = edge * (0.35 + bands * 0.5);
            gl_FragColor = vec4(color, alpha);
          }
        `,
      }),
    [],
  );

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    clock.current += delta * (reducedMotion ? 0.25 : 1);
    diskMaterial.uniforms.uTime.value = clock.current;

    if (labelRef.current) {
      const distance = camera.position.distanceTo(
        new THREE.Vector3(...BLACK_HOLE_POSITION),
      );
      const visibility = 1 - THREE.MathUtils.smoothstep(distance, NEAR, 320);
      labelRef.current.style.opacity = `${visibility * 0.85}`;
    }
  });

  return (
    <group position={BLACK_HOLE_POSITION}>
      {/* 事象の地平面。光を出さない、ただの黒 */}
      <mesh raycast={() => null}>
        <sphereGeometry args={[8.4, 32, 24]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* 光子球。ふちだけが細く光る */}
      <mesh raycast={() => null}>
        <sphereGeometry args={[9.6, 32, 24]} />
        <meshBasicMaterial
          color="#FFE9C7"
          transparent
          opacity={0.16}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* 降着円盤 */}
      <mesh
        ref={diskRef}
        material={diskMaterial}
        rotation={[Math.PI / 2.6, 0.2, 0]}
        raycast={() => null}
      >
        <ringGeometry args={[11, 37, 128, 1]} />
      </mesh>

      <Html
        center
        position={[0, 15, 0]}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: "none", userSelect: "none" }}
      >
        <div ref={labelRef} style={{ opacity: 0 }}>
          <span className="font-display text-[10px] tracking-[0.22em] whitespace-nowrap text-amber-200/80">
            {t(
              { ja: "ブラックホール", en: "Black hole" },
              locale,
            )}
          </span>
        </div>
      </Html>
    </group>
  );
}
