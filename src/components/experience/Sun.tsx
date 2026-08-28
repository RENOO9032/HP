"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { SUN_POSITION } from "@/lib/scene";

/**
 * 太陽。
 *
 * 惑星のシェーダーが使っている光の向き（LIGHT_DIR）と同じ方向に置いてある。
 * つまり、惑星の明るい面はいつも太陽の側を向く。
 * 遠くにあるので、近づいてもぶつからない。
 */
export function Sun({ reducedMotion }: { reducedMotion: boolean }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const coronaRef = useRef<THREE.Mesh>(null);
  const camera = useThree((state) => state.camera);
  const clock = useRef(0);

  const coronaMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          varying vec2 vUv;

          void main() {
            vec2 p = vUv - 0.5;
            float r = length(p) * 2.0;
            // 中心から外へ落ちていく光
            float glow = pow(max(1.0 - r, 0.0), 2.6);
            // ゆっくり回る筋
            float angle = atan(p.y, p.x);
            float rays = 0.5 + 0.5 * sin(angle * 12.0 + uTime * 0.25);
            float alpha = glow * (0.75 + rays * 0.25);
            vec3 color = mix(vec3(1.0, 0.86, 0.55), vec3(1.0, 0.98, 0.9), glow);
            gl_FragColor = vec4(color, alpha * 0.85);
          }
        `,
      }),
    [],
  );

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    clock.current += delta;
    if (!reducedMotion) coronaMaterial.uniforms.uTime.value = clock.current;

    // コロナは常にこちらを向く板として扱う
    if (coronaRef.current) coronaRef.current.quaternion.copy(camera.quaternion);

    if (coreRef.current && !reducedMotion) {
      const breath = 1 + Math.sin(clock.current * 0.6) * 0.012;
      coreRef.current.scale.setScalar(breath);
    }
  });

  return (
    <group position={SUN_POSITION}>
      <mesh ref={coreRef} raycast={() => null}>
        <sphereGeometry args={[26, 40, 32]} />
        <meshBasicMaterial color="#FFF3D0" />
      </mesh>

      <mesh ref={coronaRef} material={coronaMaterial} raycast={() => null}>
        <planeGeometry args={[210, 210]} />
      </mesh>

      {/* 遠くの惑星にも届く光 */}
      <pointLight color="#FFF1D0" intensity={4200} distance={900} decay={2} />
    </group>
  );
}
