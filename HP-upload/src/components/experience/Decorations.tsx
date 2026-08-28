"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import {
  asteroidBelt,
  asteroidBeltFar,
  decorBodies,
  moons,
  wanderers,
  wandererPosition,
  type DecorBody,
} from "@/lib/decorations";
import { planetScene } from "@/lib/scene";

const STYLE_INDEX: Record<DecorBody["style"], number> = {
  striped: 0,
  dotted: 1,
  ringed: 2,
  cratered: 3,
  swirl: 4,
};

const decorVertexShader = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vPos = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

/**
 * 装飾天体のシェーダー。
 * 絵本の惑星のように、縞・水玉・渦などの模様を「塗り分け」で描く。
 * 陰影は3段のトゥーンにして、写実に寄りすぎないようにしている。
 */
const decorFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uAccent;
  uniform float uStyle;
  uniform float uTime;

  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  const vec3 LIGHT_DIR = normalize(vec3(0.72, 0.5, 0.62));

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

  float toon(vec3 n) {
    float d = max(dot(n, LIGHT_DIR), 0.0);
    float band =
        smoothstep(0.02, 0.08, d) * 0.30
      + smoothstep(0.30, 0.36, d) * 0.30
      + smoothstep(0.66, 0.72, d) * 0.40;
    return 0.34 + band * 0.84;
  }

  void main() {
    vec3 p = normalize(vPos);
    float pattern = 0.0;

    if (uStyle < 0.5) {
      // 縞模様
      pattern = step(0.0, sin(p.y * 11.0));
    } else if (uStyle < 1.5) {
      // 水玉
      vec3 cell = floor(p * 5.0);
      float dots = noise(cell * 3.0);
      pattern = smoothstep(0.62, 0.72, dots) *
                smoothstep(0.34, 0.22, length(fract(p * 5.0) - 0.5));
    } else if (uStyle < 2.5) {
      // 太い帯
      pattern = smoothstep(0.18, 0.12, abs(p.y)) + step(0.0, sin(p.y * 5.0)) * 0.35;
    } else if (uStyle < 3.5) {
      // クレーター
      float craters = noise(p * 7.0);
      pattern = smoothstep(0.58, 0.70, craters);
    } else {
      // 渦
      float angle = atan(p.z, p.x) + p.y * 3.4 + uTime * 0.06;
      pattern = step(0.0, sin(angle * 3.0));
    }

    vec3 base = mix(uColor, uAccent, clamp(pattern, 0.0, 1.0) * 0.65);
    vec3 color = base * toon(vNormal);

    float rim = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0), 2.6);
    color += uAccent * rim * 0.35;

    gl_FragColor = vec4(color, 1.0);
  }
`;

function DecorPlanet({
  body,
  segments,
  reducedMotion,
  onTouch,
  onHover,
}: {
  body: DecorBody;
  segments: number;
  reducedMotion: boolean;
  onTouch: () => void;
  onHover: (hovering: boolean) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const sparkRef = useRef<THREE.Points>(null);
  const pulse = useRef(0);

  // 触ったときに飛び散る粒。1天体あたり14粒だけ持つ
  const sparks = useMemo(() => {
    const count = 14;
    const directions = new Float32Array(count * 3);
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      directions[i * 3] = Math.sin(phi) * Math.cos(theta);
      directions[i * 3 + 1] = Math.cos(phi);
      directions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(),
      body.radius * 6,
    );
    const material = new THREE.PointsMaterial({
      color: new THREE.Color(body.accent),
      size: body.radius * 0.28,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry, material, directions, count };
  }, [body.accent, body.radius]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: decorVertexShader,
        fragmentShader: decorFragmentShader,
        uniforms: {
          uColor: { value: new THREE.Color(body.color) },
          uAccent: { value: new THREE.Color(body.accent) },
          uStyle: { value: STYLE_INDEX[body.style] },
          uTime: { value: 0 },
        },
      }),
    [body.color, body.accent, body.style],
  );

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05) * (reducedMotion ? 0.2 : 1);
    material.uniforms.uTime.value += delta;
    if (meshRef.current) meshRef.current.rotation.y += body.spin * delta;

    // 触られた直後だけ、ぷるんと弾んで粒が散る
    pulse.current = Math.max(pulse.current - delta * 1.2, 0);
    if (groupRef.current) {
      const squash = 1 + Math.sin(pulse.current * Math.PI * 2.5) * 0.16 * pulse.current;
      groupRef.current.scale.set(1 / squash, squash, 1 / squash);
    }
    if (sparkRef.current) {
      const amount = pulse.current;
      sparkRef.current.visible = amount > 0.01;
      if (sparkRef.current.visible) {
        const spread = body.radius * (1.1 + (1 - amount) * 3.4);
        const attribute = sparkRef.current.geometry.getAttribute(
          "position",
        ) as THREE.BufferAttribute;
        for (let i = 0; i < sparks.count; i += 1) {
          attribute.setXYZ(
            i,
            sparks.directions[i * 3] * spread,
            sparks.directions[i * 3 + 1] * spread,
            sparks.directions[i * 3 + 2] * spread,
          );
        }
        attribute.needsUpdate = true;
        sparks.material.opacity = amount * amount;
      }
    }
  });

  return (
    <group position={body.position}>
      <group ref={groupRef}>
        <mesh
          ref={meshRef}
          material={material}
          rotation={[0.3, 0, 0.15]}
          onPointerDown={(event) => {
            event.stopPropagation();
            pulse.current = 1;
            onTouch();
          }}
          onPointerOver={(event) => {
            event.stopPropagation();
            onHover(true);
          }}
          onPointerOut={() => onHover(false)}
        >
          <sphereGeometry args={[body.radius, segments, segments]} />
        </mesh>
      </group>

      <points
        ref={sparkRef}
        geometry={sparks.geometry}
        material={sparks.material}
        visible={false}
        raycast={() => null}
      />
      {body.ring ? (
        <mesh rotation={[Math.PI / 2.6, 0, 0.4]} raycast={() => null}>
          <ringGeometry args={[body.radius * 1.6, body.radius * 2.4, 64, 1]} />
          <meshBasicMaterial
            color={body.accent}
            transparent
            opacity={0.42}
            side={THREE.DoubleSide}
          />
        </mesh>
      ) : null}
    </group>
  );
}

function Moons({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05) * (reducedMotion ? 0.2 : 1);
    moons.forEach((moon, index) => {
      const group = groupRefs.current[index];
      if (group) group.rotation.y += moon.speed * delta;
    });
  });

  return (
    <>
      {moons.map((moon, index) => {
        const parent = planetScene[moon.around];
        return (
          <group key={moon.id} position={parent.position}>
            <group
              ref={(node) => {
                groupRefs.current[index] = node;
              }}
              rotation={[moon.tilt, 0, moon.tilt * 0.5]}
            >
              <mesh position={[moon.distance, 0, 0]} raycast={() => null}>
                <icosahedronGeometry args={[moon.radius, 2]} />
                <meshStandardMaterial
                  color={moon.color}
                  roughness={0.85}
                  metalness={0}
                  flatShading
                />
              </mesh>
            </group>
          </group>
        );
      })}
    </>
  );
}

type Belt = typeof asteroidBelt;

/** 通り抜けられる小惑星帯。1つの InstancedMesh なので描画コールは1回 */
function AsteroidBelt({
  belt,
  reducedMotion,
}: {
  belt: Belt;
  reducedMotion: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const matrices = useMemo(() => {
    const dummy = new THREE.Object3D();
    const list: THREE.Matrix4[] = [];
    for (let i = 0; i < belt.count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const radius =
        belt.innerRadius +
        Math.random() * (belt.outerRadius - belt.innerRadius);
      dummy.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        (Math.random() - 0.5) * belt.thickness,
      );
      dummy.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI,
      );
      const scale = 0.35 + Math.random() * 1.1;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      list.push(dummy.matrix.clone());
    }
    return list;
  }, [belt]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05) * (reducedMotion ? 0.15 : 1);
    if (groupRef.current) groupRef.current.rotation.z += delta * 0.02;
  });

  return (
    <group ref={groupRef} position={belt.center} rotation={[0.25, 0, 0]}>
      <instancedMesh
        ref={(node) => {
          meshRef.current = node;
          if (!node) return;
          matrices.forEach((matrix, index) => node.setMatrixAt(index, matrix));
          node.instanceMatrix.needsUpdate = true;
        }}
        args={[undefined, undefined, belt.count]}
        raycast={() => null}
        frustumCulled={false}
      >
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#8B8578"
          roughness={0.9}
          metalness={0.05}
          flatShading
        />
      </instancedMesh>
    </group>
  );
}

/** ゆっくり流れる彗星 */
function Comet({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const time = useRef(0);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05) * (reducedMotion ? 0.15 : 1);
    time.current += delta * 0.06;
    const group = groupRef.current;
    if (!group) return;
    const t = time.current % (Math.PI * 2);
    group.position.set(
      Math.cos(t) * 62 + 4,
      Math.sin(t * 1.3) * 26,
      Math.sin(t) * 120 - 120,
    );
    group.lookAt(4, 0, -120);
  });

  return (
    <group ref={groupRef}>
      <mesh raycast={() => null}>
        <icosahedronGeometry args={[0.7, 2]} />
        <meshStandardMaterial
          color="#E0F2FE"
          emissive="#7DD3FC"
          emissiveIntensity={1.4}
          flatShading
        />
      </mesh>
      {/* 尾 */}
      <mesh position={[0, 0, 3.2]} rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
        <coneGeometry args={[0.9, 6.4, 18, 1, true]} />
        <meshBasicMaterial
          color="#67E8F9"
          transparent
          opacity={0.16}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/** 大きな漂流天体。ゆっくり回りながら、ごろごろ転がっている */
function Wanderers({ reducedMotion }: { reducedMotion: boolean }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const scratch = useMemo(() => ({ x: 0, y: 0, z: 0 }), []);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05) * (reducedMotion ? 0.2 : 1);
    const time = state.clock.getElapsedTime();
    wanderers.forEach((wanderer, index) => {
      const group = refs.current[index];
      if (!group) return;
      wandererPosition(wanderer, time, scratch);
      group.position.set(scratch.x, scratch.y, scratch.z);
      group.rotation.x += delta * 0.06;
      group.rotation.y += delta * 0.045;
    });
  });

  return (
    <>
      {wanderers.map((wanderer, index) => (
        <group
          key={wanderer.id}
          ref={(node) => {
            refs.current[index] = node;
          }}
        >
          <mesh raycast={() => null}>
            <dodecahedronGeometry args={[wanderer.radius, wanderer.detail]} />
            <meshStandardMaterial
              color={wanderer.color}
              roughness={0.95}
              metalness={0.05}
              flatShading
            />
          </mesh>
          {/* 表面の大きなくぼみ */}
          <mesh
            position={[wanderer.radius * 0.55, wanderer.radius * 0.3, wanderer.radius * 0.5]}
            raycast={() => null}
          >
            <sphereGeometry args={[wanderer.radius * 0.34, 12, 10]} />
            <meshStandardMaterial color="#5F594F" roughness={1} flatShading />
          </mesh>
        </group>
      ))}
    </>
  );
}

export function Decorations({
  segments,
  reducedMotion,
  onTouchMinor,
  onHover,
}: {
  segments: number;
  reducedMotion: boolean;
  onTouchMinor: (body: DecorBody) => void;
  onHover: (hovering: boolean) => void;
}) {
  return (
    <group>
      {decorBodies.map((body) => (
        <DecorPlanet
          key={body.id}
          body={body}
          segments={Math.max(24, Math.round(segments / 2))}
          reducedMotion={reducedMotion}
          onTouch={() => onTouchMinor(body)}
          onHover={onHover}
        />
      ))}
      <Moons reducedMotion={reducedMotion} />
      <AsteroidBelt belt={asteroidBelt} reducedMotion={reducedMotion} />
      <AsteroidBelt belt={asteroidBeltFar} reducedMotion={reducedMotion} />
      <Wanderers reducedMotion={reducedMotion} />
      <Comet reducedMotion={reducedMotion} />
    </group>
  );
}
