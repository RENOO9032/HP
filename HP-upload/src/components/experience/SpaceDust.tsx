"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * 近距離を流れる宇宙塵。
 *
 * 「宇宙空間を進んでいる」という感覚は、遠くの星ではなく
 * 近くを通り過ぎるものが作る。粒子はカメラの周囲の立方体に閉じ込め、
 * 外に出たぶんは反対側へ折り返す（頂点シェーダー内で mod を取るだけなので、
 * CPU側の更新もメモリ確保もゼロ）。
 *
 * 移動が速いほど粒子は進行方向に引き伸ばされ、線になって流れる。
 */
export function SpaceDust({
  count = 900,
  box = 90,
  reducedMotion,
}: {
  count?: number;
  box?: number;
  reducedMotion: boolean;
}) {
  const camera = useThree((state) => state.camera);
  const previousCamera = useRef(new THREE.Vector3());
  const velocity = useRef(new THREE.Vector3());
  const initialised = useRef(false);

  const { geometry, material } = useMemo(() => {
    // 1粒子 = 2頂点の線分。tail 側だけを速度方向に引き伸ばす
    const positions = new Float32Array(count * 2 * 3);
    const tails = new Float32Array(count * 2);
    const sizes = new Float32Array(count * 2);

    for (let i = 0; i < count; i += 1) {
      const x = (Math.random() - 0.5) * box;
      const y = (Math.random() - 0.5) * box;
      const z = (Math.random() - 0.5) * box;
      const brightness = 0.35 + Math.random() * 0.65;
      for (let v = 0; v < 2; v += 1) {
        const index = (i * 2 + v) * 3;
        positions[index] = x;
        positions[index + 1] = y;
        positions[index + 2] = z;
        tails[i * 2 + v] = v;
        sizes[i * 2 + v] = brightness;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aTail", new THREE.BufferAttribute(tails, 1));
    geo.setAttribute("aBright", new THREE.BufferAttribute(sizes, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), box * 2);

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uCamera: { value: new THREE.Vector3() },
        uVelocity: { value: new THREE.Vector3() },
        uBox: { value: box },
        uStretch: { value: 0 },
        uOpacity: { value: 0.5 },
      },
      vertexShader: /* glsl */ `
        attribute float aTail;
        attribute float aBright;
        uniform vec3 uCamera;
        uniform vec3 uVelocity;
        uniform float uBox;
        uniform float uStretch;
        varying float vAlpha;

        void main() {
          // カメラを中心とした立方体の中へ折り返す
          vec3 rel = position - uCamera;
          rel = mod(rel + uBox * 0.5, uBox) - uBox * 0.5;
          vec3 world = uCamera + rel;

          // 進行方向へ尾を伸ばす
          world -= uVelocity * uStretch * aTail;

          float distance = length(rel);
          // 立方体の縁で消して、粒子が急に現れないようにする
          float edge = 1.0 - smoothstep(uBox * 0.28, uBox * 0.5, distance);
          // 目の前に来すぎたものも薄くする
          float near = smoothstep(0.6, 4.0, distance);
          vAlpha = aBright * edge * near;

          vec4 mvPosition = modelViewMatrix * vec4(world, 1.0);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        varying float vAlpha;
        void main() {
          float alpha = vAlpha * uOpacity;
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(0.68, 0.85, 1.0, alpha);
        }
      `,
    });

    return { geometry: geo, material: mat };
  }, [count, box]);

  useFrame((_, rawDelta) => {
    // 極端に短いフレームで速度が跳ね上がらないよう、下限を 4ms にする
    const delta = Math.max(Math.min(rawDelta, 0.05), 0.004);

    if (!initialised.current) {
      previousCamera.current.copy(camera.position);
      initialised.current = true;
    }

    velocity.current
      .copy(camera.position)
      .sub(previousCamera.current)
      .divideScalar(delta);
    previousCamera.current.copy(camera.position);

    // 画面遷移などで一瞬だけ大きく動いたときに線が伸びきらないよう上限をかける
    if (velocity.current.length() > 120) velocity.current.setLength(120);
    const speed = velocity.current.length();
    const uniforms = material.uniforms;
    (uniforms.uCamera.value as THREE.Vector3).copy(camera.position);
    (uniforms.uVelocity.value as THREE.Vector3).copy(velocity.current);

    // 速いほど長い線になる。reduced motion では伸ばさない
    const stretch = reducedMotion ? 0 : Math.min(speed / 40, 1) * 0.09;
    uniforms.uStretch.value = THREE.MathUtils.lerp(
      uniforms.uStretch.value as number,
      stretch,
      Math.min(delta * 6, 1),
    );
    uniforms.uOpacity.value = THREE.MathUtils.lerp(
      uniforms.uOpacity.value as number,
      0.22 + Math.min(speed / 60, 1) * 0.5,
      Math.min(delta * 4, 1),
    );
  });

  return (
    <lineSegments
      geometry={geometry}
      material={material}
      raycast={() => null}
      frustumCulled={false}
    />
  );
}
