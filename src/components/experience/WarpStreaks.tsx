"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * ワープ演出。カメラ空間に固定した線分群を、航行中だけ伸ばして表示する。
 * 要件 §12.3（急激なロール、カメラ揺れ、FOV急変を避ける）に従い、
 * カメラ自体は動かさず、線の長さと不透明度だけを変化させる。
 */
export function WarpStreaks({
  intensity,
  enabled,
}: {
  intensity: number;
  enabled: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const camera = useThree((state) => state.camera);
  const current = useRef(0);

  const { geometry, material } = useMemo(() => {
    const count = 220;
    const positions = new Float32Array(count * 6);
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.6 + Math.random() * 9;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      const z = -3 - Math.random() * 26;
      positions[i * 6] = x;
      positions[i * 6 + 1] = y;
      positions[i * 6 + 2] = z;
      positions[i * 6 + 3] = x;
      positions[i * 6 + 4] = y;
      positions[i * 6 + 5] = z - 1;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color("#7DD3FC"),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: geo, material: mat };
  }, []);

  useFrame((_, delta) => {
    const target = enabled ? intensity : 0;
    current.current = THREE.MathUtils.lerp(
      current.current,
      target,
      Math.min(delta * 7, 1),
    );

    const group = groupRef.current;
    if (!group) return;

    group.visible = current.current > 0.01;
    material.opacity = current.current * 0.55;
    // Z方向にだけ伸ばして流線にする
    group.scale.set(1, 1, 1 + current.current * 22);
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
