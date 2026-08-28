"use client";

import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { constellations } from "@/lib/constellations";
import { SKY_RADIUS } from "@/lib/scene";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/content";

/** 星座を貼る距離。星空と同じ球面に置く */
const SKY = SKY_RADIUS * 0.9;

/**
 * 実在の星座を空に描く。
 *
 * 2Dの並びを、指定した方角の接平面（右方向と上方向）に貼り付けている。
 * 星空と同じくカメラに追従させるので、どこまで飛んでも星座の形は崩れない。
 * これは正しい（実際の星座も、太陽系の中を移動したくらいでは形が変わらない）。
 */
export function Constellations({ locale }: { locale: Locale }) {
  const groupRef = useRef<THREE.Group>(null);
  const camera = useThree((state) => state.camera);

  const shapes = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);

    return constellations.map((constellation) => {
      const forward = new THREE.Vector3(...constellation.direction).normalize();
      // 接平面の2軸を作る。真上を向いているときだけ基準を変える
      const reference =
        Math.abs(forward.dot(up)) > 0.95
          ? new THREE.Vector3(1, 0, 0)
          : up.clone();
      const right = new THREE.Vector3()
        .crossVectors(reference, forward)
        .normalize();
      const top = new THREE.Vector3().crossVectors(forward, right).normalize();

      const points = constellation.stars.map(([x, y]) =>
        forward
          .clone()
          .multiplyScalar(SKY)
          .addScaledVector(right, x * constellation.scale)
          .addScaledVector(top, y * constellation.scale),
      );

      // 星
      const starPositions = new Float32Array(points.length * 3);
      const starSizes = new Float32Array(points.length);
      points.forEach((point, index) => {
        starPositions[index * 3] = point.x;
        starPositions[index * 3 + 1] = point.y;
        starPositions[index * 3 + 2] = point.z;
        starSizes[index] = constellation.bright?.includes(index) ? 5.6 : 3.4;
      });

      const starGeometry = new THREE.BufferGeometry();
      starGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(starPositions, 3),
      );
      starGeometry.setAttribute(
        "aSize",
        new THREE.BufferAttribute(starSizes, 1),
      );
      starGeometry.boundingSphere = new THREE.Sphere(
        new THREE.Vector3(),
        SKY * 1.4,
      );

      // 線
      const linePositions = new Float32Array(constellation.lines.length * 6);
      constellation.lines.forEach(([from, to], index) => {
        linePositions.set(points[from].toArray(), index * 6);
        linePositions.set(points[to].toArray(), index * 6 + 3);
      });
      const lineGeometry = new THREE.BufferGeometry();
      lineGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(linePositions, 3),
      );
      lineGeometry.boundingSphere = new THREE.Sphere(
        new THREE.Vector3(),
        SKY * 1.4,
      );

      // ラベルは星座の中心に置く
      const center = points
        .reduce((sum, point) => sum.add(point), new THREE.Vector3())
        .divideScalar(points.length);

      return { constellation, starGeometry, lineGeometry, center };
    });
  }, []);

  const starMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        uniforms: { uPixelRatio: { value: 1 } },
        vertexShader: /* glsl */ `
          attribute float aSize;
          uniform float uPixelRatio;
          void main() {
            gl_PointSize = aSize * uPixelRatio;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          void main() {
            float d = length(gl_PointCoord - 0.5) * 2.0;
            float core = smoothstep(1.0, 0.25, d);
            float halo = smoothstep(1.0, 0.0, d) * 0.45;
            float alpha = clamp(core + halo, 0.0, 1.0);
            if (alpha < 0.01) discard;
            gl_FragColor = vec4(0.92, 0.96, 1.0, alpha);
          }
        `,
      }),
    [],
  );

  const lineMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#7DD3FC"),
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        depthTest: false,
      }),
    [],
  );

  useFrame((state) => {
    starMaterial.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
    // 星空と同じく、カメラに追従させて視差をなくす
    groupRef.current?.position.copy(camera.position);
  });

  return (
    <group ref={groupRef} renderOrder={-9}>
      {shapes.map(({ constellation, starGeometry, lineGeometry, center }) => (
        <group key={constellation.id}>
          <lineSegments
            geometry={lineGeometry}
            material={lineMaterial}
            raycast={() => null}
            frustumCulled={false}
          />
          <points
            geometry={starGeometry}
            material={starMaterial}
            raycast={() => null}
            frustumCulled={false}
          />
          <Html
            center
            position={center.toArray()}
            zIndexRange={[6, 0]}
            style={{ pointerEvents: "none", userSelect: "none" }}
          >
            <span className="font-display text-[9px] tracking-[0.24em] whitespace-nowrap text-sky-200/45">
              {t(constellation.name, locale)}
            </span>
          </Html>
        </group>
      ))}
    </group>
  );
}
