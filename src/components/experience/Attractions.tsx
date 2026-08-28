"use client";

import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { rides, rideCurve, type Ride } from "@/lib/rides";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/content";

/** 入口の案内が出はじめる距離 */
const SIGN_NEAR = 40;
const SIGN_FAR = 140;

/** 入口の目印。コースの始点に置く */
function Entrance({
  ride,
  locale,
  onBoard,
  onHover,
}: {
  ride: Ride;
  locale: Locale;
  onBoard: () => void;
  onHover: (hovering: boolean) => void;
}) {
  const camera = useThree((state) => state.camera);
  const signRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const start = useMemo(() => new THREE.Vector3(...ride.path[0]), [ride.path]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (ringRef.current) {
      ringRef.current.rotation.z = time * 0.6;
      ringRef.current.quaternion.setFromEuler(
        new THREE.Euler(0, 0, time * 0.5),
      );
    }
    if (signRef.current) {
      const distance = camera.position.distanceTo(start);
      const visibility = 1 - THREE.MathUtils.smoothstep(distance, SIGN_NEAR, SIGN_FAR);
      signRef.current.style.opacity = `${visibility}`;
      signRef.current.style.pointerEvents = visibility > 0.5 ? "auto" : "none";
    }
  });

  return (
    <group position={ride.path[0]}>
      <Html
        center
        position={[0, ride.entryRadius + 3, 0]}
        zIndexRange={[11, 0]}
        style={{ userSelect: "none" }}
      >
        <div ref={signRef} style={{ opacity: 0, transition: "opacity 140ms" }}>
          <button
            type="button"
            onClick={onBoard}
            onPointerOver={() => onHover(true)}
            onPointerOut={() => onHover(false)}
            className="rounded-full border-2 px-4 py-1.5 font-display text-[11px] font-bold tracking-[0.12em] whitespace-nowrap backdrop-blur-sm transition-transform duration-200 hover:scale-110"
            style={{
              borderColor: ride.color,
              color: ride.color,
              background: "rgba(2,4,10,0.8)",
              boxShadow: `0 0 20px ${ride.color}44`,
            }}
          >
            {t(ride.name, locale)}
          </button>
        </div>
      </Html>

      {/* 入口の輪。ここを通ると乗れる */}
      <mesh ref={ringRef} raycast={() => null}>
        <torusGeometry args={[ride.entryRadius, 0.32, 10, 44]} />
        <meshStandardMaterial
          color={ride.color}
          emissive={ride.color}
          emissiveIntensity={1.4}
          metalness={0.4}
          roughness={0.4}
        />
      </mesh>

      <mesh
        onPointerDown={(event) => {
          event.stopPropagation();
          onBoard();
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          onHover(true);
        }}
        onPointerOut={() => onHover(false)}
      >
        <sphereGeometry args={[ride.entryRadius, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <pointLight color={ride.color} intensity={12} distance={40} decay={2} />
    </group>
  );
}

/** ウォータースライダー。管の中を水の玉が漂っている */
function WaterSlide({ ride }: { ride: Ride }) {
  const dropsRef = useRef<THREE.Points>(null);
  const curve = useMemo(() => rideCurve(ride), [ride]);

  const tube = useMemo(
    () => new THREE.TubeGeometry(curve, 160, 4.2, 16, false),
    [curve],
  );

  const drops = useMemo(() => {
    const count = 90;
    const positions = new Float32Array(count * 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 400);
    const material = new THREE.PointsMaterial({
      color: new THREE.Color("#BAE6FD"),
      size: 1.1,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    return { geometry, material, count };
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const points = dropsRef.current;
    if (!points) return;
    const attribute = points.geometry.getAttribute(
      "position",
    ) as THREE.BufferAttribute;
    const scratch = new THREE.Vector3();
    for (let i = 0; i < drops.count; i += 1) {
      // 水は落ちない。管に沿ってゆっくり漂うだけ
      const t = ((i / drops.count + time * 0.012) % 1 + 1) % 1;
      curve.getPointAt(t, scratch);
      const wobble = i * 1.7;
      attribute.setXYZ(
        i,
        scratch.x + Math.sin(time * 0.4 + wobble) * 2.4,
        scratch.y + Math.cos(time * 0.33 + wobble) * 2.4,
        scratch.z + Math.sin(time * 0.29 + wobble * 1.3) * 2.4,
      );
    }
    attribute.needsUpdate = true;
  });

  return (
    <group>
      <mesh geometry={tube} raycast={() => null}>
        <meshPhysicalMaterial
          color="#7DD3FC"
          transparent
          opacity={0.16}
          roughness={0.1}
          metalness={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <points
        ref={dropsRef}
        geometry={drops.geometry}
        material={drops.material}
        raycast={() => null}
      />
    </group>
  );
}

/** 観覧車。上下がないので、どこが頂上なのか決まっていない */
function FerrisWheel({ ride }: { ride: Ride }) {
  const wheelRef = useRef<THREE.Group>(null);
  const centre = useMemo(() => {
    const sum = ride.path.reduce(
      (acc, point) => acc.add(new THREE.Vector3(...point)),
      new THREE.Vector3(),
    );
    return sum.divideScalar(ride.path.length);
  }, [ride.path]);
  const radius = useMemo(
    () => new THREE.Vector3(...ride.path[0]).distanceTo(centre),
    [ride.path, centre],
  );

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    // 1周がコースの所要時間と同じになる速さで回す
    if (wheelRef.current) {
      wheelRef.current.rotation.z += (Math.PI * 2 * delta) / ride.duration;
    }
  });

  return (
    <group position={centre}>
      <group ref={wheelRef}>
        {/* 外輪 */}
        <mesh raycast={() => null}>
          <torusGeometry args={[radius, 0.5, 10, 72]} />
          <meshStandardMaterial
            color="#E2E8F0"
            metalness={0.75}
            roughness={0.35}
          />
        </mesh>
        {/* スポークと客車 */}
        {Array.from({ length: 10 }).map((_, index) => {
          const angle = (index / 10) * Math.PI * 2;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          return (
            <group key={index}>
              <mesh
                position={[x / 2, y / 2, 0]}
                rotation={[0, 0, angle + Math.PI / 2]}
                raycast={() => null}
              >
                <boxGeometry args={[0.18, radius, 0.18]} />
                <meshStandardMaterial color="#94A3B8" metalness={0.7} />
              </mesh>
              <mesh position={[x, y, 0]} raycast={() => null}>
                <sphereGeometry args={[1.5, 16, 14]} />
                <meshStandardMaterial
                  color={
                    ["#F9A8D4", "#FDE68A", "#A7F3D0", "#BFDBFE", "#DDD6FE"][
                      index % 5
                    ]
                  }
                  roughness={0.5}
                />
              </mesh>
              {/* 客車の窓 */}
              <mesh position={[x * 1.05, y * 1.05, 1.1]} raycast={() => null}>
                <sphereGeometry args={[0.5, 12, 10]} />
                <meshBasicMaterial color="#FEF3C7" />
              </mesh>
            </group>
          );
        })}
      </group>
      {/* 中心の軸 */}
      <mesh raycast={() => null}>
        <sphereGeometry args={[1.8, 18, 14]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.3} />
      </mesh>
      <pointLight color="#FDE68A" intensity={16} distance={70} decay={2} />
    </group>
  );
}

/** カタパルト。抜けていくリングが並んでいる */
function Catapult({ ride }: { ride: Ride }) {
  const curve = useMemo(() => rideCurve(ride), [ride]);
  const ringsRef = useRef<THREE.Group>(null);

  const rings = useMemo(() => {
    const count = 14;
    const scratch = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    return Array.from({ length: count }, (_, index) => {
      const t = index / (count - 1);
      curve.getPointAt(t, scratch);
      curve.getTangentAt(t, tangent);
      const quaternion = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        tangent.clone().normalize(),
      );
      return {
        position: scratch.clone(),
        quaternion,
        // 先へ行くほど輪が小さくなる＝速くなる感じを出す
        radius: 5.5 - t * 2.6,
      };
    });
  }, [curve]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    ringsRef.current?.children.forEach((child, index) => {
      child.rotation.z += delta * (0.4 + index * 0.08);
    });
  });

  return (
    <group ref={ringsRef}>
      {rings.map((ring, index) => (
        <mesh
          key={index}
          position={ring.position}
          quaternion={ring.quaternion}
          raycast={() => null}
        >
          <torusGeometry args={[ring.radius, 0.22, 8, 32]} />
          <meshStandardMaterial
            color="#FBBF24"
            emissive="#FBBF24"
            emissiveIntensity={0.9 + index * 0.12}
            metalness={0.6}
            roughness={0.35}
          />
        </mesh>
      ))}
    </group>
  );
}

/** コーヒーカップ。止まらない */
function Teacups({ ride }: { ride: Ride }) {
  const discRef = useRef<THREE.Group>(null);
  const cupsRef = useRef<THREE.Group>(null);
  const centre = useMemo(() => {
    const sum = ride.path.reduce(
      (acc, point) => acc.add(new THREE.Vector3(...point)),
      new THREE.Vector3(),
    );
    sum.divideScalar(ride.path.length);
    // 受け皿はコースより下。船は受け皿の上を回る
    sum.y -= 9;
    return sum;
  }, [ride.path]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    // 受け皿と、その上のカップが別々に回る。止める仕組みは無い
    if (discRef.current) discRef.current.rotation.y += delta * 0.35;
    cupsRef.current?.children.forEach((cup, index) => {
      cup.rotation.y += delta * (1.1 + index * 0.4);
    });
  });

  return (
    <group position={centre}>
      <group ref={discRef}>
        {/* 受け皿 */}
        <mesh raycast={() => null}>
          <cylinderGeometry args={[24, 24, 0.8, 48]} />
          <meshStandardMaterial color="#4C1D95" metalness={0.4} roughness={0.6} />
        </mesh>
        <group ref={cupsRef}>
          {Array.from({ length: 4 }).map((_, index) => {
            const angle = (index / 4) * Math.PI * 2;
            return (
              <group
                key={index}
                position={[Math.cos(angle) * 13, 2.4, Math.sin(angle) * 13]}
              >
                <mesh raycast={() => null}>
                  <cylinderGeometry args={[4.4, 3, 4.4, 20, 1, true]} />
                  <meshStandardMaterial
                    color={["#F9A8D4", "#FDE68A", "#A7F3D0", "#BFDBFE"][index]}
                    side={THREE.DoubleSide}
                    roughness={0.5}
                  />
                </mesh>
                {/* 取っ手 */}
                <mesh position={[4.4, 0, 0]} rotation={[0, Math.PI / 2, 0]} raycast={() => null}>
                  <torusGeometry args={[1.5, 0.35, 8, 20]} />
                  <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>
      <pointLight color={ride.color} intensity={18} distance={90} decay={2} />
    </group>
  );
}

/** 遊覧船のコース。等間隔に門が浮いている */
function TourGates({ ride }: { ride: Ride }) {
  const curve = useMemo(() => rideCurve(ride), [ride]);

  const gates = useMemo(() => {
    const count = 24;
    const point = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    return Array.from({ length: count }, (_, index) => {
      const t = index / count;
      curve.getPointAt(t, point);
      curve.getTangentAt(t, tangent);
      return {
        position: point.clone(),
        quaternion: new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 0, 1),
          tangent.clone().normalize(),
        ),
      };
    });
  }, [curve]);

  return (
    <group>
      {gates.map((gate, index) => (
        <mesh
          key={index}
          position={gate.position}
          quaternion={gate.quaternion}
          raycast={() => null}
        >
          <torusGeometry args={[9, 0.2, 6, 26]} />
          <meshStandardMaterial
            color={ride.color}
            emissive={ride.color}
            emissiveIntensity={0.7}
            transparent
            opacity={0.55}
          />
        </mesh>
      ))}
    </group>
  );
}

export function Attractions({
  locale,
  onBoard,
  onHover,
}: {
  locale: Locale;
  onBoard: (id: Ride["id"]) => void;
  onHover: (hovering: boolean) => void;
}) {
  return (
    <group>
      {rides.map((ride) => (
        <group key={ride.id}>
          {ride.id === "slide" ? <WaterSlide ride={ride} /> : null}
          {ride.id === "wheel" ? <FerrisWheel ride={ride} /> : null}
          {ride.id === "catapult" ? <Catapult ride={ride} /> : null}
          {ride.id === "teacup" ? <Teacups ride={ride} /> : null}
          {ride.id === "tour" ? <TourGates ride={ride} /> : null}
          <Entrance
            ride={ride}
            locale={locale}
            onBoard={() => onBoard(ride.id)}
            onHover={onHover}
          />
        </group>
      ))}
    </group>
  );
}
