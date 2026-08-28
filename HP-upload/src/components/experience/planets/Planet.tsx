"use client";

import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { PlanetSceneConfig } from "@/lib/scene";
import {
  atmosphereFragmentShader,
  atmosphereVertexShader,
  planetFragmentShaders,
  planetVertexShader,
} from "./planetShaders";

type PlanetProps = {
  config: PlanetSceneConfig;
  /** 惑星の脇に出す番号と名前 */
  label: { order: number; name: string; theme: string };
  showLabel: boolean;
  active: boolean;
  highlighted: boolean;
  visited: boolean;
  segments: number;
  reducedMotion: boolean;
  observe: boolean;
  onSelect: () => void;
  /** すでに滞在している惑星に触れたとき（ミニイベント） */
  onTouch: () => void;
  onHover: (hovering: boolean) => void;
};

const ringVertexShader = /* glsl */ `
  varying vec3 vLocal;
  void main() {
    vLocal = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ringFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uInner;
  uniform float uOuter;
  varying vec3 vLocal;

  void main() {
    float r = length(vLocal.xy);
    float t = clamp((r - uInner) / max(uOuter - uInner, 0.0001), 0.0, 1.0);
    float edge = smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.82, t);
    float angle = atan(vLocal.y, vLocal.x) / 6.28318;
    float stream = smoothstep(0.45, 1.0, fract(angle * 9.0 - uTime * 0.09));
    float bands = 0.55 + 0.45 * sin(t * 26.0);
    float alpha = edge * (0.16 + 0.34 * stream) * bands;
    gl_FragColor = vec4(uColor, clamp(alpha, 0.0, 0.7));
  }
`;

export function Planet({
  config,
  label,
  showLabel,
  active,
  highlighted,
  visited,
  segments,
  reducedMotion,
  observe,
  onSelect,
  onTouch,
  onHover,
}: PlanetProps) {
  const camera = useThree((state) => state.camera);
  const groupRef = useRef<THREE.Group>(null);
  const surfaceRef = useRef<THREE.Mesh>(null);
  const satelliteRef = useRef<THREE.Group>(null);
  const ringItemsRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const observeRef = useRef(0);
  const pulseRef = useRef(0);
  const shockRef = useRef<THREE.Mesh>(null);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: planetVertexShader,
      fragmentShader: planetFragmentShaders[config.id],
      transparent: config.id === "quantum",
      depthWrite: config.id !== "quantum",
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(config.color) },
        uGlow: { value: new THREE.Color(config.glow) },
        uActive: { value: 0 },
        uHighlight: { value: 0 },
        uObserve: { value: 0 },
        uPulse: { value: 0 },
      },
    });
  }, [config.id, config.color, config.glow]);

  const atmosphereMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uGlow: { value: new THREE.Color(config.glow) },
        uIntensity: { value: 0.5 },
      },
    });
  }, [config.glow]);

  const ringMaterial = useMemo(() => {
    if (config.id !== "venture") return null;
    return new THREE.ShaderMaterial({
      vertexShader: ringVertexShader,
      fragmentShader: ringFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uColor: { value: new THREE.Color(config.glow) },
        uTime: { value: 0 },
        uInner: { value: config.radius * 1.45 },
        uOuter: { value: config.radius * 2.5 },
      },
    });
  }, [config.id, config.glow, config.radius]);

  // QUANTUM: 周囲を漂うROS粒子（概念表現）
  const particles = useMemo(() => {
    if (config.id !== "quantum") return null;
    const count = 160;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = config.radius * (1.35 + Math.random() * 0.85);
      seeds[i * 3] = theta;
      seeds[i * 3 + 1] = phi;
      seeds[i * 3 + 2] = radius;
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return { geometry, seeds, count };
  }, [config.id, config.radius]);

  const particleMaterial = useMemo(() => {
    if (config.id !== "quantum") return null;
    return new THREE.PointsMaterial({
      color: new THREE.Color("#A5F3FC"),
      size: 0.055,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
  }, [config.id]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const speed = reducedMotion ? 0.18 : 1;

    if (surfaceRef.current) {
      surfaceRef.current.rotation.y += config.spin * delta * speed;
      // 近づいたり選んだりすると、ほんの少しふくらむ
      const targetScale = active ? 1.06 : highlighted ? 1.04 : 1;
      const current = surfaceRef.current.scale.x;
      surfaceRef.current.scale.setScalar(
        THREE.MathUtils.lerp(current, targetScale, Math.min(delta * 6, 1)),
      );
    }

    const uniforms = material.uniforms;
    uniforms.uTime.value += delta * speed;
    uniforms.uActive.value = THREE.MathUtils.lerp(
      uniforms.uActive.value as number,
      active ? 1 : 0,
      delta * 4,
    );
    uniforms.uHighlight.value = THREE.MathUtils.lerp(
      uniforms.uHighlight.value as number,
      highlighted ? 1 : 0,
      delta * 6,
    );

    observeRef.current = THREE.MathUtils.lerp(
      observeRef.current,
      observe ? 1 : 0,
      delta * 3,
    );
    uniforms.uObserve.value = observeRef.current;

    // 触れたときの反応。1 から 0 へ落ちていくあいだ、惑星ごとに違う演出が走る
    pulseRef.current = Math.max(pulseRef.current - delta * 0.55, 0);
    uniforms.uPulse.value = pulseRef.current;

    // 触れた場所から広がる輪
    if (shockRef.current) {
      const shock = shockRef.current;
      const amount = pulseRef.current;
      shock.visible = amount > 0.01;
      if (shock.visible) {
        const scale = config.radius * (1.2 + (1 - amount) * 2.6);
        shock.scale.setScalar(scale);
        shock.quaternion.copy(camera.quaternion);
        const shockMaterial = shock.material as THREE.MeshBasicMaterial;
        shockMaterial.opacity = amount * amount * 0.55;
      }
    }

    atmosphereMaterial.uniforms.uIntensity.value = THREE.MathUtils.lerp(
      atmosphereMaterial.uniforms.uIntensity.value as number,
      0.42 + (active ? 0.5 : 0) + (highlighted ? 0.35 : 0) + (visited ? 0.1 : 0),
      delta * 4,
    );

    if (ringMaterial) {
      ringMaterial.uniforms.uTime.value += delta * speed;
    }

    if (satelliteRef.current) {
      satelliteRef.current.rotation.y += delta * 0.5 * speed;
      const child = satelliteRef.current.children[0];
      if (child) child.rotation.x += delta * 1.1 * speed;
    }

    if (ringItemsRef.current) {
      ringItemsRef.current.rotation.z -= delta * 0.22 * speed;
    }

    if (particlesRef.current && particles) {
      const attr = particlesRef.current.geometry.getAttribute(
        "position",
      ) as THREE.BufferAttribute;
      const time = uniforms.uTime.value as number;
      const pull = observeRef.current;
      for (let i = 0; i < particles.count; i += 1) {
        const theta = particles.seeds[i * 3] + time * 0.14 * (1 + (i % 3) * 0.2);
        const phi =
          particles.seeds[i * 3 + 1] + Math.sin(time * 0.5 + i) * 0.045;
        const radius = particles.seeds[i * 3 + 2] * (1 - pull * 0.18);
        attr.setXYZ(
          i,
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.cos(phi),
          radius * Math.sin(phi) * Math.sin(theta),
        );
      }
      attr.needsUpdate = true;
      if (particleMaterial) {
        particleMaterial.opacity = 0.35 + pull * 0.5 + (active ? 0.15 : 0);
        particleMaterial.size = 0.05 + pull * 0.045;
      }
    }
  });

  return (
    <group ref={groupRef} position={config.position}>
      <mesh
        ref={surfaceRef}
        rotation={[config.tilt, 0, config.tilt * 0.4]}
        material={material}
        onPointerDown={(event) => {
          event.stopPropagation();
          // すでにこの惑星にいるなら、選び直すのではなく反応を返す
          if (active) {
            pulseRef.current = 1;
            onTouch();
          } else {
            onSelect();
          }
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          onHover(true);
        }}
        onPointerOut={() => onHover(false)}
      >
        <sphereGeometry args={[config.radius, segments, segments]} />
      </mesh>

      {/* 触れた瞬間に広がる輪 */}
      <mesh ref={shockRef} visible={false} raycast={() => null}>
        <ringGeometry args={[0.86, 1, 64]} />
        <meshBasicMaterial
          color={config.glow}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh material={atmosphereMaterial} raycast={() => null}>
        <sphereGeometry
          args={[
            config.radius * 1.12,
            Math.max(24, segments / 2),
            Math.max(24, segments / 2),
          ]}
        />
      </mesh>

      {showLabel ? (
        <Html
          center
          position={[0, config.radius * 1.8, 0]}
          zIndexRange={[12, 0]}
          style={{ pointerEvents: "none", userSelect: "none" }}
        >
          <div
            className="flex -translate-y-1/2 items-center gap-2 rounded-full border px-3 py-1 whitespace-nowrap backdrop-blur-sm"
            style={{
              borderColor: `${config.color}66`,
              background: "rgba(1,3,10,0.62)",
              boxShadow: highlighted || active ? `0 0 18px ${config.color}55` : undefined,
            }}
          >
            <span
              className="font-display text-[9px] tracking-[0.2em]"
              style={{ color: config.color }}
            >
              {String(label.order).padStart(2, "0")}
            </span>
            <span className="font-display text-[10px] tracking-[0.16em] text-starlight">
              {label.name}
            </span>
          </div>
        </Html>
      ) : null}

      {config.id === "origin" ? (
        <group ref={satelliteRef} rotation={[0.5, 0, 0.2]}>
          <mesh position={[config.radius * 2.05, 0, 0]} raycast={() => null}>
            <icosahedronGeometry args={[config.radius * 0.16, 1]} />
            <meshStandardMaterial
              color="#F8FAFC"
              emissive="#94A3B8"
              emissiveIntensity={0.35}
              roughness={0.55}
              metalness={0.1}
              flatShading
            />
          </mesh>
        </group>
      ) : null}

      {config.id === "venture" && ringMaterial ? (
        <group rotation={[Math.PI / 2.35, 0, 0.35]}>
          <mesh material={ringMaterial} raycast={() => null}>
            <ringGeometry
              args={[config.radius * 1.45, config.radius * 2.5, 128, 1]}
            />
          </mesh>
          <group ref={ringItemsRef}>
            {[0, 1, 2, 3, 4].map((index) => {
              const angle = (index / 5) * Math.PI * 2;
              const radius = config.radius * (1.7 + (index % 3) * 0.24);
              return (
                <mesh
                  key={index}
                  position={[
                    Math.cos(angle) * radius,
                    Math.sin(angle) * radius,
                    0,
                  ]}
                  raycast={() => null}
                >
                  <sphereGeometry args={[config.radius * 0.075, 12, 12]} />
                  <meshBasicMaterial color="#FDE68A" />
                </mesh>
              );
            })}
          </group>
        </group>
      ) : null}

      {config.id === "quantum" && particles && particleMaterial ? (
        <points
          ref={particlesRef}
          geometry={particles.geometry}
          material={particleMaterial}
          raycast={() => null}
        />
      ) : null}
    </group>
  );
}
