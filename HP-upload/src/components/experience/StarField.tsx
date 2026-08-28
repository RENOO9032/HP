"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { SKY_RADIUS } from "@/lib/scene";

/**
 * 星空。
 *
 * カメラ位置に毎フレーム追従させることで、どれだけ飛んでも視差が出ない
 * 「無限遠の星」になる。近くを流れる粒子（SpaceDust）と役割を分けており、
 * 移動感はあちらが担当する。
 *
 * 1つの Points にまとめているので描画コールは1回だけ（要件 §11.1）。
 */
export function StarField({
  count,
  reducedMotion,
}: {
  count: number;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const camera = useThree((state) => state.camera);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const seeds = new Float32Array(count);

    const white = new THREE.Color("#FFFFFF");
    const blue = new THREE.Color("#93C5FD");
    const cyan = new THREE.Color("#A5F3FC");
    const warm = new THREE.Color("#FDE68A");
    const rose = new THREE.Color("#FDA4AF");

    for (let i = 0; i < count; i += 1) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = SKY_RADIUS * (0.82 + Math.random() * 0.18);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      // 白が大半、少数だけ青・暖色・桃色を混ぜる
      const roll = Math.random();
      const color =
        roll > 0.88
          ? blue
          : roll > 0.82
            ? cyan
            : roll > 0.76
              ? warm
              : roll > 0.72
                ? rose
                : white;
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      // 小さい星が多く、たまに大きい星がある分布
      const t = Math.random();
      sizes[i] = 0.75 + Math.pow(t, 3.2) * 3.6;
      seeds[i] = Math.random() * 6.28;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geo.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(),
      SKY_RADIUS * 1.1,
    );

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      fog: false,
      uniforms: {
        uTime: { value: 0 },
        uTwinkle: { value: reducedMotion ? 0 : 1 },
        uPixelRatio: { value: 1 },
      },
      vertexShader: /* glsl */ `
        attribute float aSize;
        attribute float aSeed;
        attribute vec3 aColor;
        uniform float uTime;
        uniform float uTwinkle;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vColor = aColor;
          float twinkle = 1.0 + uTwinkle * 0.22 * sin(uTime * 1.1 + aSeed * 3.0);
          vAlpha = clamp(0.55 + 0.45 * twinkle, 0.0, 1.0);
          // 星は無限遠にあるので、距離ではなくサイズ属性だけで大きさを決める
          gl_PointSize = aSize * uPixelRatio * twinkle;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          // 芯をはっきり、外側にごく薄いにじみ
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float core = smoothstep(1.0, 0.35, d);
          float halo = smoothstep(1.0, 0.0, d) * 0.35;
          float alpha = clamp(core + halo, 0.0, 1.0) * vAlpha;
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
    });

    return { geometry: geo, material: mat };
  }, [count, reducedMotion]);

  useFrame((state, delta) => {
    material.uniforms.uTime.value += Math.min(delta, 0.05);
    material.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
    if (groupRef.current) {
      // カメラに追従＝視差ゼロ。どこまで飛んでも星の並びは変わらない
      groupRef.current.position.copy(camera.position);
      if (!reducedMotion) groupRef.current.rotation.y += delta * 0.002;
    }
  });

  return (
    <group ref={groupRef}>
      <points
        geometry={geometry}
        material={material}
        raycast={() => null}
        frustumCulled={false}
        renderOrder={-10}
      />
    </group>
  );
}
