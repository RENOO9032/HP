"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const COUNT = 26;
const DURATION = 2.6;
/** 次の流星群までの待ち時間（秒） */
const MIN_GAP = 38;
const MAX_GAP = 78;

/**
 * ときどき起きる流星群。
 *
 * 何もしていない時間にも「宇宙で何かが起きた」と感じられるようにするための演出。
 * 呼び出し側にも知らせて、画面に短いトーストを出す。
 */
export function MeteorShower({
  enabled,
  onStart,
}: {
  enabled: boolean;
  onStart: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const camera = useThree((state) => state.camera);
  const timer = useRef(12);
  const progress = useRef(-1);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(COUNT * 2 * 3);
    const tails = new Float32Array(COUNT * 2);
    const seeds = new Float32Array(COUNT * 2);

    for (let i = 0; i < COUNT; i += 1) {
      // カメラの前方に、斜めに並ぶ帯として配置する
      const x = -34 + Math.random() * 26;
      const y = 8 + Math.random() * 26;
      const z = -18 - Math.random() * 46;
      const seed = 0.4 + Math.random() * 0.6;
      for (let v = 0; v < 2; v += 1) {
        const index = (i * 2 + v) * 3;
        positions[index] = x;
        positions[index + 1] = y;
        positions[index + 2] = z;
        tails[i * 2 + v] = v;
        seeds[i * 2 + v] = seed;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aTail", new THREE.BufferAttribute(tails, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 400);

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uProgress: { value: 0 },
        uSpan: { value: 90 },
      },
      vertexShader: /* glsl */ `
        attribute float aTail;
        attribute float aSeed;
        uniform float uProgress;
        uniform float uSpan;
        varying float vAlpha;

        void main() {
          // 右下へ流れる
          vec3 dir = normalize(vec3(0.72, -0.62, -0.31));
          float travelled = uProgress * uSpan * (0.7 + aSeed * 0.6);
          vec3 world = position + dir * travelled - dir * aTail * (2.5 + aSeed * 5.0);

          // 出はじめと終わりでふっと消える
          vAlpha = sin(clamp(uProgress, 0.0, 1.0) * 3.14159) * aSeed;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vAlpha;
        void main() {
          if (vAlpha < 0.01) discard;
          gl_FragColor = vec4(0.85, 0.95, 1.0, vAlpha * 0.9);
        }
      `,
    });

    return { geometry: geo, material: mat };
  }, []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const group = groupRef.current;
    if (!group) return;

    if (progress.current >= 0) {
      progress.current += delta / DURATION;
      if (progress.current > 1) progress.current = -1;
    } else if (enabled) {
      timer.current -= delta;
      if (timer.current <= 0) {
        timer.current = MIN_GAP + Math.random() * (MAX_GAP - MIN_GAP);
        progress.current = 0;
        onStart();
      }
    }

    const active = progress.current >= 0;
    group.visible = active;
    if (!active) return;

    material.uniforms.uProgress.value = progress.current;
    // カメラの視界を横切らせる
    group.position.copy(camera.position);
    group.quaternion.copy(camera.quaternion);
  });

  return (
    <group ref={groupRef} visible={false}>
      <lineSegments
        geometry={geometry}
        material={material}
        raycast={() => null}
        frustumCulled={false}
      />
    </group>
  );
}
