"use client";

import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import {
  nebulaWords,
  phenomena,
  supernovae,
  type PhenomenonId,
} from "@/content/phenomena";
import { timeline } from "@/content/timeline";
import { t } from "@/lib/i18n";
import type { Locale, PlanetId } from "@/types/content";

/** 名札が出る距離 */
const NEAR = 70;
const FADE = 190;
/** ワームホールに入ったとみなす距離 */
export const WORMHOLE_RADIUS = 8;

/**
 * 近づいたときだけ出る名札。
 * 全部の現象で同じ見た目にして、「触れるもの」だと一目で分かるようにする。
 */
function Marker({
  id,
  locale,
  height,
  onOpen,
  onHover,
}: {
  id: PhenomenonId;
  locale: Locale;
  height: number;
  onOpen: (id: PhenomenonId) => void;
  onHover: (hovering: boolean) => void;
}) {
  const camera = useThree((state) => state.camera);
  const ref = useRef<HTMLDivElement>(null);
  const item = phenomena[id];
  const home = useMemo(() => new THREE.Vector3(...item.position), [item.position]);

  useFrame(() => {
    if (!ref.current) return;
    const distance = camera.position.distanceTo(home);
    const visibility = 1 - THREE.MathUtils.smoothstep(distance, NEAR, FADE);
    ref.current.style.opacity = `${visibility}`;
    ref.current.style.pointerEvents = visibility > 0.5 ? "auto" : "none";
  });

  return (
    <Html
      center
      position={[0, height, 0]}
      zIndexRange={[11, 0]}
      style={{ userSelect: "none" }}
    >
      <div ref={ref} style={{ opacity: 0, transition: "opacity 140ms" }}>
        <button
          type="button"
          onClick={() => onOpen(id)}
          onPointerOver={() => onHover(true)}
          onPointerOut={() => onHover(false)}
          className="rounded-full border-2 px-3 py-1 font-display text-[10px] font-bold tracking-[0.1em] whitespace-nowrap backdrop-blur-sm transition-transform duration-200 hover:scale-110"
          style={{
            borderColor: item.color,
            color: item.color,
            background: "rgba(2,4,10,0.78)",
          }}
        >
          {t(item.label, locale)}
        </button>
      </div>
    </Html>
  );
}

/** 押しやすくするための、見えない当たり判定 */
function HitSphere({
  radius,
  onOpen,
  onHover,
}: {
  radius: number;
  onOpen: () => void;
  onHover: (hovering: boolean) => void;
}) {
  return (
    <mesh
      onPointerDown={(event) => {
        event.stopPropagation();
        onOpen();
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        onHover(true);
      }}
      onPointerOut={() => onHover(false)}
    >
      <sphereGeometry args={[radius, 12, 12]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

/** ワームホール。渦を巻く口 */
function Wormhole({
  id,
  locale,
  reducedMotion,
  onOpen,
  onHover,
}: {
  id: "wormhole-a" | "wormhole-b";
  locale: Locale;
  reducedMotion: boolean;
  onOpen: (id: PhenomenonId) => void;
  onHover: (hovering: boolean) => void;
}) {
  const item = phenomena[id];
  const camera = useThree((state) => state.camera);
  const groupRef = useRef<THREE.Group>(null);
  const clock = useRef(0);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(item.color) },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uColor;
          varying vec2 vUv;

          void main() {
            vec2 p = vUv - 0.5;
            float r = length(p) * 2.0;
            if (r > 1.0) discard;

            // 中心へ吸い込まれていく渦
            float angle = atan(p.y, p.x);
            float swirl = angle * 3.0 - uTime * 2.2 + (1.0 - r) * 9.0;
            float bands = 0.5 + 0.5 * sin(swirl);

            // 中心は暗く、ふちが光る
            float mouth = smoothstep(0.0, 0.5, r);
            float rim = smoothstep(1.0, 0.72, r) * smoothstep(0.55, 0.95, r);
            vec3 color = mix(vec3(0.02, 0.0, 0.06), uColor, mouth);
            float alpha = mouth * (0.28 + bands * 0.42) + rim * 0.9;
            gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
          }
        `,
      }),
    [item.color],
  );

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05) * (reducedMotion ? 0.25 : 1);
    clock.current += delta;
    material.uniforms.uTime.value = clock.current;
    // 口はいつもこちらを向く
    groupRef.current?.quaternion.copy(camera.quaternion);
  });

  return (
    <group position={item.position}>
      <group ref={groupRef}>
        <mesh material={material} raycast={() => null}>
          <circleGeometry args={[8.5, 48]} />
        </mesh>
        <mesh raycast={() => null}>
          <ringGeometry args={[8.4, 9.4, 64]} />
          <meshBasicMaterial
            color={item.color}
            transparent
            opacity={0.55}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
      <HitSphere radius={9} onOpen={() => onOpen(id)} onHover={onHover} />
      <Marker id={id} locale={locale} height={12} onOpen={onOpen} onHover={onHover} />
      <pointLight color={item.color} intensity={14} distance={44} decay={2} />
    </group>
  );
}

/** 星雲。粒が集まって、少しのあいだ言葉になる */
function Nebula({
  locale,
  reducedMotion,
  onOpen,
  onHover,
}: {
  locale: Locale;
  reducedMotion: boolean;
  onOpen: (id: PhenomenonId) => void;
  onHover: (hovering: boolean) => void;
}) {
  const item = phenomena.nebula;
  const pointsRef = useRef<THREE.Points>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const wordTextRef = useRef<HTMLSpanElement>(null);
  const clock = useRef(0);
  const wordIndex = useRef(0);

  const cloud = useMemo(() => {
    const count = 420;
    const positions = new Float32Array(count * 3);
    const home = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 6 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.cos(phi) * 0.7;
      const z = radius * Math.sin(phi) * Math.sin(theta);
      home.set([x, y, z], i * 3);
      positions.set([x, y, z], i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 40);
    const material = new THREE.PointsMaterial({
      color: new THREE.Color(item.color),
      size: 0.5,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry, material, home, count };
  }, [item.color]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05) * (reducedMotion ? 0.25 : 1);
    clock.current += delta;

    // 6秒で1周期。集まる → 言葉が出る → ほどける
    const cycle = 6;
    const phase = (clock.current % cycle) / cycle;
    const gather = Math.sin(Math.max(phase - 0.15, 0) * Math.PI * 1.6);
    const pull = THREE.MathUtils.clamp(gather, 0, 1);

    const points = pointsRef.current;
    if (points) {
      const attribute = points.geometry.getAttribute(
        "position",
      ) as THREE.BufferAttribute;
      for (let i = 0; i < cloud.count; i += 1) {
        const drift = Math.sin(clock.current * 0.4 + i) * 0.6;
        attribute.setXYZ(
          i,
          cloud.home[i * 3] * (1 - pull * 0.72) + drift * (1 - pull),
          cloud.home[i * 3 + 1] * (1 - pull * 0.82),
          cloud.home[i * 3 + 2] * (1 - pull * 0.72) - drift * (1 - pull),
        );
      }
      attribute.needsUpdate = true;
      cloud.material.opacity = 0.32 + pull * 0.45;
    }

    // 集まりきったところで言葉を出す
    if (wordRef.current) {
      wordRef.current.style.opacity = `${THREE.MathUtils.clamp(pull * 1.6 - 0.5, 0, 1)}`;
    }
    /*
     * 言葉を入れ替えるときは、Reactの状態ではなくDOMを直接書き換える。
     * 6秒ごとに再描画すると、シーン全体が作り直されてフレームが落ちるため。
     */
    if (phase < 0.02 && wordTextRef.current) {
      wordIndex.current = (wordIndex.current + 1) % nebulaWords.length;
      wordTextRef.current.textContent = t(
        nebulaWords[wordIndex.current],
        locale,
      );
    }
  });

  return (
    <group position={item.position}>
      <points
        ref={pointsRef}
        geometry={cloud.geometry}
        material={cloud.material}
        raycast={() => null}
      />
      <Html
        center
        position={[0, 0, 0]}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: "none", userSelect: "none" }}
      >
        <div ref={wordRef} style={{ opacity: 0 }}>
          <span
            ref={wordTextRef}
            className="font-display text-sm font-bold tracking-[0.14em] whitespace-nowrap"
            style={{ color: item.color, textShadow: `0 0 22px ${item.color}` }}
          >
            {t(nebulaWords[0], locale)}
          </span>
        </div>
      </Html>
      <HitSphere radius={14} onOpen={() => onOpen("nebula")} onHover={onHover} />
      <Marker id="nebula" locale={locale} height={24} onOpen={onOpen} onHover={onHover} />
    </group>
  );
}

/** パルサー。光るたびに経歴を1つずつ映す */
function Pulsar({
  locale,
  reducedMotion,
  onOpen,
  onHover,
}: {
  locale: Locale;
  reducedMotion: boolean;
  onOpen: (id: PhenomenonId) => void;
  onHover: (hovering: boolean) => void;
}) {
  const item = phenomena.pulsar;
  const beamRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const labelTextRef = useRef<HTMLSpanElement>(null);
  const camera = useThree((state) => state.camera);
  const clock = useRef(0);
  const step = useRef(0);
  const home = useMemo(() => new THREE.Vector3(...item.position), [item.position]);

  /** 1つの経歴を映しておく時間（秒） */
  const INTERVAL = 3.6;

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05) * (reducedMotion ? 0.3 : 1);
    clock.current += delta;

    if (beamRef.current) beamRef.current.rotation.y += delta * 1.9;

    const phase = (clock.current % INTERVAL) / INTERVAL;
    // 光るのは周期のはじめの一瞬だけ
    const flash = Math.max(1 - phase * 6, 0);
    if (coreRef.current) {
      const material = coreRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.55 + flash * 0.45;
      coreRef.current.scale.setScalar(1 + flash * 0.4);
    }
    // 経歴を1つ進める。ここもDOMを直接書き換える
    if (phase < 0.02 && labelTextRef.current) {
      step.current = (step.current + 1) % timeline.length;
      const entry = timeline[step.current];
      labelTextRef.current.textContent = `${String(step.current + 1).padStart(2, "0")} · ${t(entry.title, locale)}`;
    }

    if (labelRef.current) {
      const distance = camera.position.distanceTo(home);
      const near = 1 - THREE.MathUtils.smoothstep(distance, 60, 150);
      labelRef.current.style.opacity = `${near * (0.35 + flash * 0.65)}`;
    }
  });

  return (
    <group position={item.position}>
      <mesh ref={coreRef} raycast={() => null}>
        <sphereGeometry args={[1.5, 20, 16]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.8} />
      </mesh>

      {/* 上下に伸びるビーム */}
      <group ref={beamRef}>
        {[1, -1].map((side) => (
          <mesh
            key={side}
            position={[0, side * 9, 0]}
            rotation={[side === 1 ? 0 : Math.PI, 0, 0.35]}
            raycast={() => null}
          >
            <coneGeometry args={[2.4, 18, 18, 1, true]} />
            <meshBasicMaterial
              color={item.color}
              transparent
              opacity={0.16}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      <Html
        center
        position={[0, 4.6, 0]}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: "none", userSelect: "none" }}
      >
        <div ref={labelRef} style={{ opacity: 0 }}>
          <span
            ref={labelTextRef}
            className="rounded-full bg-space/85 px-3 py-1 font-display text-[10px] tracking-[0.1em] whitespace-nowrap text-solar"
          >
            {`01 · ${t(timeline[0].title, locale)}`}
          </span>
        </div>
      </Html>

      <HitSphere radius={5} onOpen={() => onOpen("pulsar")} onHover={onHover} />
      <Marker id="pulsar" locale={locale} height={13} onOpen={onOpen} onHover={onHover} />
      <pointLight color={item.color} intensity={16} distance={50} decay={2} />
    </group>
  );
}

/** 重力レンズ。背後の星が輪になって回り込む */
function GravitationalLens({
  locale,
  onOpen,
  onHover,
}: {
  locale: Locale;
  onOpen: (id: PhenomenonId) => void;
  onHover: (hovering: boolean) => void;
}) {
  const item = phenomena.lens;
  const camera = useThree((state) => state.camera);
  const groupRef = useRef<THREE.Group>(null);
  const clock = useRef(0);

  const material = useMemo(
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

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453);
          }

          void main() {
            vec2 p = vUv - 0.5;
            float r = length(p) * 2.0;
            if (r > 1.0) discard;

            // 背後の星を、中心を避けるように引き伸ばして描く
            float angle = atan(p.y, p.x);
            float bent = r + 0.42 / max(r, 0.16);
            vec2 sampled = vec2(angle * 2.2, bent * 2.4 + uTime * 0.02);
            vec2 cell = floor(sampled * 7.0);
            float star = step(0.955, hash(cell));
            float twinkle = 0.6 + 0.4 * sin(uTime * 1.4 + hash(cell) * 30.0);

            // アインシュタイン環
            float ring = smoothstep(0.06, 0.0, abs(r - 0.52));

            float alpha = star * twinkle * smoothstep(1.0, 0.3, r) * 0.9
                        + ring * 0.35;
            vec3 color = mix(vec3(0.72, 0.84, 1.0), vec3(1.0, 0.95, 0.85), ring);
            gl_FragColor = vec4(color, alpha);
          }
        `,
      }),
    [],
  );

  useFrame((_, rawDelta) => {
    clock.current += Math.min(rawDelta, 0.05);
    material.uniforms.uTime.value = clock.current;
    groupRef.current?.quaternion.copy(camera.quaternion);
  });

  return (
    <group position={item.position}>
      <group ref={groupRef}>
        <mesh material={material} raycast={() => null}>
          <circleGeometry args={[13, 48]} />
        </mesh>
      </group>
      <HitSphere radius={9} onOpen={() => onOpen("lens")} onHover={onHover} />
      <Marker id="lens" locale={locale} height={16} onOpen={onOpen} onHover={onHover} />
    </group>
  );
}

/** 宇宙ステーション。静かに全体を見渡す場所 */
function Station({
  locale,
  reducedMotion,
  onOpen,
  onHover,
}: {
  locale: Locale;
  reducedMotion: boolean;
  onOpen: (id: PhenomenonId) => void;
  onHover: (hovering: boolean) => void;
}) {
  const item = phenomena.station;
  const ringRef = useRef<THREE.Group>(null);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05) * (reducedMotion ? 0.25 : 1);
    if (ringRef.current) ringRef.current.rotation.z += delta * 0.18;
  });

  return (
    <group position={item.position} rotation={[0.4, 0.3, 0]}>
      {/* 回転する居住リング */}
      <group ref={ringRef}>
        <mesh raycast={() => null}>
          <torusGeometry args={[5.4, 0.7, 12, 60]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.75} roughness={0.35} />
        </mesh>
        {[0, 1, 2, 3].map((index) => {
          const angle = (index / 4) * Math.PI * 2;
          return (
            <mesh
              key={index}
              position={[Math.cos(angle) * 2.7, Math.sin(angle) * 2.7, 0]}
              rotation={[0, 0, angle]}
              raycast={() => null}
            >
              <boxGeometry args={[5.4, 0.28, 0.28]} />
              <meshStandardMaterial color="#94A3B8" metalness={0.7} roughness={0.4} />
            </mesh>
          );
        })}
        {/* 居住区の窓 */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => {
          const angle = (index / 8) * Math.PI * 2;
          return (
            <mesh
              key={index}
              position={[Math.cos(angle) * 5.4, Math.sin(angle) * 5.4, 0.72]}
              raycast={() => null}
            >
              <sphereGeometry args={[0.2, 10, 10]} />
              <meshBasicMaterial color="#FEF3C7" />
            </mesh>
          );
        })}
      </group>

      {/* 中心の軸 */}
      <mesh raycast={() => null}>
        <cylinderGeometry args={[0.9, 0.9, 3.4, 16]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.8} roughness={0.3} />
      </mesh>

      <HitSphere radius={7} onOpen={() => onOpen("station")} onHover={onHover} />
      <Marker id="station" locale={locale} height={9} onOpen={onOpen} onHover={onHover} />
      <pointLight color="#FEF3C7" intensity={9} distance={30} decay={2} />
    </group>
  );
}

/** ダイソン球。太陽を囲む骨組み */
function DysonSphere({
  locale,
  reducedMotion,
  onOpen,
  onHover,
}: {
  locale: Locale;
  reducedMotion: boolean;
  onOpen: (id: PhenomenonId) => void;
  onHover: (hovering: boolean) => void;
}) {
  const item = phenomena.dyson;
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05) * (reducedMotion ? 0.2 : 1);
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.03;
      groupRef.current.rotation.x += delta * 0.012;
    }
  });

  return (
    <group position={item.position}>
      <group ref={groupRef}>
        {/* 骨組みの輪。まだ球にはなっていない */}
        {[
          [0, 0, 0],
          [Math.PI / 2, 0, 0],
          [0, 0, Math.PI / 2],
          [0.7, 0.4, 0.2],
          [-0.6, 1.1, 0],
        ].map((rotation, index) => (
          <mesh
            key={index}
            rotation={rotation as [number, number, number]}
            raycast={() => null}
          >
            <torusGeometry args={[46, 0.9, 8, 90]} />
            <meshStandardMaterial
              color="#78716C"
              metalness={0.8}
              roughness={0.45}
              emissive={item.color}
              emissiveIntensity={0.28}
            />
          </mesh>
        ))}

        {/* 集光パネル。まだ数枚しかない */}
        {[0, 1, 2, 3, 4, 5].map((index) => {
          const angle = (index / 6) * Math.PI * 2;
          const tilt = index * 0.4;
          return (
            <mesh
              key={index}
              position={[
                Math.cos(angle) * 46,
                Math.sin(tilt) * 22,
                Math.sin(angle) * 46,
              ]}
              rotation={[tilt, angle, 0]}
              raycast={() => null}
            >
              <boxGeometry args={[16, 0.5, 11]} />
              <meshStandardMaterial
                color="#1F2937"
                metalness={0.6}
                roughness={0.35}
                emissive={item.color}
                emissiveIntensity={0.22}
              />
            </mesh>
          );
        })}
      </group>

      <HitSphere radius={50} onOpen={() => onOpen("dyson")} onHover={onHover} />
      <Marker id="dyson" locale={locale} height={62} onOpen={onOpen} onHover={onHover} />
    </group>
  );
}

/** 超新星。転機の惑星を初めて開いたときだけ、静かに広がる */
function Supernova({
  id,
  active,
  reducedMotion,
}: {
  id: string;
  active: boolean;
  reducedMotion: boolean;
}) {
  const nova = supernovae.find((entry) => entry.id === id);
  const shellRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const progress = useRef(0);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05) * (reducedMotion ? 0.4 : 1);
    if (active && progress.current < 1) {
      progress.current = Math.min(progress.current + delta * 0.075, 1);
    }
    const amount = progress.current;

    if (shellRef.current) {
      shellRef.current.visible = amount > 0.001;
      shellRef.current.scale.setScalar(1 + amount * 34);
      const material = shellRef.current.material as THREE.MeshBasicMaterial;
      // 広がるほど薄くなる
      material.opacity = Math.sin(amount * Math.PI) * 0.32;
    }
    if (coreRef.current) {
      coreRef.current.visible = amount > 0.001;
      const material = coreRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = Math.max(1 - amount * 2.4, 0) * 0.9;
      coreRef.current.scale.setScalar(1 + amount * 3);
    }
  });

  if (!nova) return null;

  return (
    <group position={nova.position}>
      <mesh ref={coreRef} visible={false} raycast={() => null}>
        <sphereGeometry args={[2.4, 20, 16]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0} />
      </mesh>
      <mesh ref={shellRef} visible={false} raycast={() => null}>
        <sphereGeometry args={[3, 28, 20]} />
        <meshBasicMaterial
          color={nova.color}
          transparent
          opacity={0}
          side={THREE.BackSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

export function Phenomena({
  locale,
  reducedMotion,
  visitedPlanets,
  onOpen,
  onHover,
}: {
  locale: Locale;
  reducedMotion: boolean;
  visitedPlanets: PlanetId[];
  onOpen: (id: PhenomenonId) => void;
  onHover: (hovering: boolean) => void;
}) {
  return (
    <group>
      <Wormhole
        id="wormhole-a"
        locale={locale}
        reducedMotion={reducedMotion}
        onOpen={onOpen}
        onHover={onHover}
      />
      <Wormhole
        id="wormhole-b"
        locale={locale}
        reducedMotion={reducedMotion}
        onOpen={onOpen}
        onHover={onHover}
      />
      <Nebula
        locale={locale}
        reducedMotion={reducedMotion}
        onOpen={onOpen}
        onHover={onHover}
      />
      <Pulsar
        locale={locale}
        reducedMotion={reducedMotion}
        onOpen={onOpen}
        onHover={onHover}
      />
      <GravitationalLens locale={locale} onOpen={onOpen} onHover={onHover} />
      <Station
        locale={locale}
        reducedMotion={reducedMotion}
        onOpen={onOpen}
        onHover={onHover}
      />
      <DysonSphere
        locale={locale}
        reducedMotion={reducedMotion}
        onOpen={onOpen}
        onHover={onHover}
      />

      {supernovae.map((nova) => (
        <Supernova
          key={nova.id}
          id={nova.id}
          active={visitedPlanets.includes(nova.trigger)}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
}
