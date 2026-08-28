"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { NEBULA_RADIUS } from "@/lib/scene";

/**
 * 背景の星雲。半径300の球を内側から見ているだけなので描画コールは1回、
 * テクスチャも読み込まない。真っ黒な背景に奥行きを与え、
 * 移動したときに「宇宙の中にいる」感覚を作るための層。
 */
export function Nebula({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const camera = useThree((state) => state.camera);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        depthTest: false,
        fog: false,
        uniforms: {
          uTime: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          varying vec3 vDir;

          float hash(vec3 p) {
            p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419));
            p *= 17.0;
            return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
          }

          float noise(vec3 x) {
            vec3 i = floor(x);
            vec3 f = fract(x);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(mix(hash(i), hash(i + vec3(1.0, 0.0, 0.0)), f.x),
                  mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
              mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x),
                  mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
              f.z);
          }

          float fbm(vec3 p) {
            float v = 0.0;
            float a = 0.5;
            for (int i = 0; i < 5; i++) {
              v += a * noise(p);
              p *= 2.07;
              a *= 0.5;
            }
            return v;
          }

          void main() {
            vec3 d = vDir;
            float slow = uTime * 0.006;
            float clouds = fbm(d * 2.1 + vec3(slow, 0.0, -slow));
            float detail = fbm(d * 5.3 + 4.0);

            // シアン（量子）と紫（未来）の2色だけで構成し、ブランドから外れないようにする
            vec3 deepBlue = vec3(0.04, 0.14, 0.30);
            vec3 violet = vec3(0.16, 0.07, 0.32);
            float mixer = smoothstep(0.35, 0.75, fbm(d * 1.3 + 9.0));
            vec3 tint = mix(deepBlue, violet, mixer);

            // 参考にした宇宙サイトのように、背景の主役はあくまで「黒」。
            // 星雲はごく薄い色味として置き、暗闇の平坦さだけを取り除く。
            float density = smoothstep(0.62, 0.98, clouds) * 0.05
                          + smoothstep(0.80, 1.0, detail) * 0.018;

            // 天の川のような帯を1本だけ、かすかに通す
            float band = exp(-pow(d.y * 2.2, 2.0)) * 0.018;

            vec3 color = tint * (density + band);

            gl_FragColor = vec4(color, 1.0);
          }
        `,
      }),
    [],
  );

  useFrame((_, delta) => {
    if (!reducedMotion) {
      material.uniforms.uTime.value += Math.min(delta, 0.05);
    }
    // 星空と同じくカメラに追従させ、視差を出さない
    groupRef.current?.position.copy(camera.position);
  });

  return (
    <group ref={groupRef}>
      <mesh
        material={material}
        raycast={() => null}
        frustumCulled={false}
        renderOrder={-20}
      >
        <sphereGeometry args={[NEBULA_RADIUS, 32, 24]} />
      </mesh>
    </group>
  );
}
