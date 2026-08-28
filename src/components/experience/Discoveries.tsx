"use client";

import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { discoveries, type Discovery } from "@/content/discoveries";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/content";

/** かけらを自動で拾える距離 */
const PICKUP_DISTANCE = 7;
/** 「なにかある」と気づける距離 */
const NOTICE_DISTANCE = 46;

/**
 * 集める星のかけら。
 * 近づくと自然に吸い込まれ、クリックでも拾える。
 */
function Fragment({
  item,
  collected,
  canPickUp,
  onCollect,
}: {
  item: Discovery;
  collected: boolean;
  /** 近づいて自動で拾えるか（操縦中だけ true） */
  canPickUp: boolean;
  onCollect: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const camera = useThree((state) => state.camera);
  const clock = useRef(Math.random() * 10);
  const gathered = useRef(0);
  const home = useMemo(() => new THREE.Vector3(...item.position), [item.position]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    clock.current += delta;
    const group = groupRef.current;
    if (!group) return;

    // 拾ったあとは、しぼんで消える
    gathered.current = THREE.MathUtils.lerp(
      gathered.current,
      collected ? 1 : 0,
      Math.min(delta * 3.5, 1),
    );
    const scale = (1 - gathered.current) * (1 + Math.sin(clock.current * 2) * 0.1);
    group.scale.setScalar(Math.max(scale, 0.0001));
    group.visible = scale > 0.02;

    group.position.copy(home);
    group.position.y += Math.sin(clock.current * 1.1) * 0.6;
    group.rotation.y += delta * 1.1;
    group.rotation.x += delta * 0.35;

    if (haloRef.current) {
      const material = haloRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.18 + Math.sin(clock.current * 2.2) * 0.1;
      haloRef.current.quaternion.copy(camera.quaternion);
    }

    // 近づいたら自動で回収。
    // 自動航行のカメラが通りがかっただけで拾えてしまわないよう、
    // 自分で操縦しているときだけ有効にする。
    if (canPickUp && !collected && camera.position.distanceTo(home) < PICKUP_DISTANCE) {
      onCollect();
    }
  });

  return (
    <group ref={groupRef}>
      {/* 遠くからでも見える光の粒。
          点光源は使わない（7個ぶん増えると標準マテリアルの負荷が跳ね上がるため）。
          発光マテリアル＋Bloom で十分に光って見える。 */}
      <mesh ref={haloRef} raycast={() => null}>
        <circleGeometry args={[2.6, 24]} />
        <meshBasicMaterial
          color={item.color}
          transparent
          opacity={0.2}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {/* 小さいので、クリックの当たり判定は広めに取る */}
      <mesh
        onPointerDown={(event) => {
          event.stopPropagation();
          onCollect();
        }}
      >
        <sphereGeometry args={[2.2, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh ref={coreRef} raycast={() => null}>
        <octahedronGeometry args={[0.72, 0]} />
        <meshStandardMaterial
          color={item.color}
          emissive={item.color}
          emissiveIntensity={2.6}
          roughness={0.2}
          metalness={0.1}
          flatShading
        />
      </mesh>
    </group>
  );
}

/** 触るとメッセージが開くオブジェクト */
function Interactable({
  item,
  seen,
  locale,
  onOpen,
  onHover,
}: {
  item: Discovery;
  seen: boolean;
  locale: Locale;
  onOpen: () => void;
  onHover: (hovering: boolean) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const blinkRef = useRef<THREE.Mesh>(null);
  const camera = useThree((state) => state.camera);
  const clock = useRef(Math.random() * 10);
  const near = useRef(false);
  const nearAmount = useRef(0);
  const markerRef = useRef<HTMLDivElement>(null);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    clock.current += delta;
    const group = groupRef.current;
    if (!group) return;

    group.position.y = item.position[1] + Math.sin(clock.current * 0.8) * 0.35;

    group.rotation.y += delta * (item.kind === "capsule" ? 0.35 : 0.12);

    const distance = camera.position.distanceTo(
      new THREE.Vector3(...item.position),
    );
    near.current = distance < NOTICE_DISTANCE;
    nearAmount.current = THREE.MathUtils.lerp(
      nearAmount.current,
      near.current ? 1 : 0,
      Math.min(delta * 3, 1),
    );

    /*
     * マーカーは近づいたときだけ出す。
     * 全部を常に出すと、遠くから見たときに「?」だらけになって
     * 画面が渋滞し、かえって何も気づけなくなる。
     * DOMを直接触っているのは、毎フレームReactを再描画させないため。
     */
    if (markerRef.current) {
      const visibility = 1 - THREE.MathUtils.smoothstep(distance, 70, 130);
      markerRef.current.style.opacity = `${visibility}`;
      markerRef.current.style.pointerEvents = visibility > 0.5 ? "auto" : "none";
    }

    if (blinkRef.current) {
      const material = blinkRef.current.material as THREE.MeshBasicMaterial;
      // 未発見のあいだは強く点滅して「触ってほしい」と主張する
      const pulse = 0.5 + 0.5 * Math.sin(clock.current * (seen ? 1.6 : 3.4));
      material.opacity = (seen ? 0.35 : 0.55 + pulse * 0.45) * (0.35 + nearAmount.current * 0.65);
    }
  });

  const handlers = {
    onPointerDown: (event: { stopPropagation: () => void }) => {
      event.stopPropagation();
      onOpen();
    },
    onPointerOver: (event: { stopPropagation: () => void }) => {
      event.stopPropagation();
      onHover(true);
    },
    onPointerOut: () => onHover(false),
  };

  return (
    <group ref={groupRef} position={item.position}>
      {/*
        遠くからでも「何かある」と分かり、そのまま押せるマーカー。
        小さな3Dオブジェクトを正確にクリックさせるのは難しいので、
        当たり判定はこのHTMLと、下の透明な球が受け持つ。
      */}
      <Html
        center
        position={[0, 2.6, 0]}
        zIndexRange={[11, 0]}
        style={{ userSelect: "none" }}
      >
        <div ref={markerRef} style={{ opacity: 0, transition: "opacity 120ms" }}>
        <button
          type="button"
          onClick={onOpen}
          onPointerOver={() => onHover(true)}
          onPointerOut={() => onHover(false)}
          className={`flex h-7 min-w-7 items-center justify-center rounded-full border-2 px-2 font-display text-[10px] font-bold whitespace-nowrap backdrop-blur-sm transition-transform duration-200 hover:scale-110 ${
            seen ? "" : "animate-pulse-soft"
          }`}
          style={{
            borderColor: item.color,
            color: item.color,
            background: "rgba(2,4,10,0.72)",
            boxShadow: seen ? undefined : `0 0 16px ${item.color}66`,
          }}
        >
          {seen && item.title ? t(item.title, locale) : "?"}
        </button>
        </div>
      </Html>

      {/* クリックしやすいよう、見えない当たり判定を広げておく */}
      <mesh {...handlers}>
        <sphereGeometry args={[2.6, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {item.kind === "beacon" ? (
        <group {...handlers}>
          <mesh position={[0, -1.4, 0]}>
            <cylinderGeometry args={[0.16, 0.22, 2.8, 12]} />
            <meshStandardMaterial color="#64748B" metalness={0.8} roughness={0.4} />
          </mesh>
          <mesh>
            <icosahedronGeometry args={[0.85, 1]} />
            <meshStandardMaterial
              color="#0F172A"
              emissive={item.color}
              emissiveIntensity={0.7}
              flatShading
            />
          </mesh>
          <mesh ref={blinkRef} position={[0, 1.1, 0]} raycast={() => null}>
            <sphereGeometry args={[0.34, 16, 16]} />
            <meshBasicMaterial color={item.color} transparent opacity={0.8} />
          </mesh>
        </group>
      ) : null}

      {item.kind === "signpost" ? (
        <group {...handlers}>
          <mesh position={[0, -1.8, 0]}>
            <cylinderGeometry args={[0.1, 0.12, 3.4, 10]} />
            <meshStandardMaterial color="#78716C" roughness={0.8} />
          </mesh>
          {[
            { y: 0.5, x: -1.1 },
            { y: -0.35, x: 1.1 },
          ].map((plate, index) => (
            <mesh key={index} position={[plate.x, plate.y, 0]}>
              <boxGeometry args={[2.2, 0.7, 0.1]} />
              <meshStandardMaterial
                color={index === 0 ? "#F8FAFC" : item.color}
                roughness={0.6}
              />
            </mesh>
          ))}
          <mesh ref={blinkRef} raycast={() => null}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshBasicMaterial color={item.color} transparent opacity={0.6} />
          </mesh>
          {item.signs ? (
            <Html
              center
              position={[0, 1.7, 0]}
              zIndexRange={[11, 0]}
              style={{ pointerEvents: "none", userSelect: "none" }}
            >
              <div className="flex gap-2 whitespace-nowrap font-display text-[9px] tracking-[0.18em]">
                <span className="rounded-full bg-space/80 px-2 py-1 text-starlight">
                  {item.signs.left}
                </span>
                <span
                  className="rounded-full bg-space/80 px-2 py-1"
                  style={{ color: item.color }}
                >
                  {item.signs.right}
                </span>
              </div>
            </Html>
          ) : null}
        </group>
      ) : null}

      {item.kind === "capsule" ? (
        <group {...handlers}>
          <mesh rotation={[0, 0, Math.PI / 6]}>
            <capsuleGeometry args={[0.6, 1.5, 6, 16]} />
            <meshStandardMaterial
              color="#E2E8F0"
              metalness={0.85}
              roughness={0.28}
            />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 6]} position={[0, 0, 0]}>
            <torusGeometry args={[0.63, 0.05, 8, 28]} />
            <meshStandardMaterial
              color={item.color}
              emissive={item.color}
              emissiveIntensity={1.4}
            />
          </mesh>
          <mesh ref={blinkRef} raycast={() => null}>
            <sphereGeometry args={[1.3, 16, 16]} />
            <meshBasicMaterial
              color={item.color}
              transparent
              opacity={0.2}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      ) : null}

      {/* 自動販売機。電源が入っていないので、光っているのは反射だけ */}
      {item.kind === "vending" ? (
        <group {...handlers} rotation={[0, 0.4, 0.1]}>
          <mesh>
            <boxGeometry args={[1.5, 2.6, 0.9]} />
            <meshStandardMaterial color="#B91C1C" roughness={0.5} metalness={0.3} />
          </mesh>
          {/* 商品の並ぶ窓。消えている */}
          <mesh position={[-0.25, 0.35, 0.47]}>
            <boxGeometry args={[0.8, 1.5, 0.04]} />
            <meshStandardMaterial color="#0B1220" roughness={0.25} metalness={0.5} />
          </mesh>
          {/* 取り出し口 */}
          <mesh position={[0, -1.05, 0.47]}>
            <boxGeometry args={[1.1, 0.35, 0.04]} />
            <meshStandardMaterial color="#1F2937" roughness={0.7} />
          </mesh>
          <mesh ref={blinkRef} position={[0.45, 0.6, 0.48]} raycast={() => null}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshBasicMaterial color={item.color} transparent opacity={0.4} />
          </mesh>
        </group>
      ) : null}

      {/* 片方だけの靴下 */}
      {item.kind === "sock" ? (
        <group {...handlers} rotation={[0.4, 0.2, 0.5]}>
          <mesh>
            <capsuleGeometry args={[0.34, 1.0, 6, 14]} />
            <meshStandardMaterial color="#FBCFE8" roughness={0.95} />
          </mesh>
          {/* つま先 */}
          <mesh position={[0.34, -0.62, 0]} rotation={[0, 0, Math.PI / 2.4]}>
            <capsuleGeometry args={[0.32, 0.42, 6, 14]} />
            <meshStandardMaterial color="#FBCFE8" roughness={0.95} />
          </mesh>
          {/* 履き口の線 */}
          <mesh position={[0, 0.58, 0]}>
            <torusGeometry args={[0.35, 0.06, 8, 20]} />
            <meshStandardMaterial color="#F472B6" roughness={0.9} />
          </mesh>
          <mesh ref={blinkRef} raycast={() => null}>
            <sphereGeometry args={[1.1, 12, 12]} />
            <meshBasicMaterial
              color={item.color}
              transparent
              opacity={0.12}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      ) : null}

      {/* 工事中の三角看板とバリケード */}
      {item.kind === "roadwork" ? (
        <group {...handlers}>
          <mesh position={[0, -1.5, 0]}>
            <cylinderGeometry args={[0.09, 0.11, 2.6, 8]} />
            <meshStandardMaterial color="#78716C" roughness={0.85} />
          </mesh>
          <mesh rotation={[0, 0, 0]}>
            <cylinderGeometry args={[0.02, 1.25, 0.12, 3]} />
            <meshStandardMaterial
              color="#FDE68A"
              roughness={0.6}
              emissive="#FBBF24"
              emissiveIntensity={0.3}
            />
          </mesh>
          {/* 縞のバリケード */}
          {[-0.45, 0.05].map((y, index) => (
            <mesh key={index} position={[0, y - 2.6, 0]} rotation={[0, 0, 0.06]}>
              <boxGeometry args={[2.4, 0.3, 0.1]} />
              <meshStandardMaterial
                color={index === 0 ? "#F97316" : "#F8FAFC"}
                roughness={0.7}
              />
            </mesh>
          ))}
          <mesh ref={blinkRef} position={[1.3, -2.4, 0]} raycast={() => null}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshBasicMaterial color="#FB923C" transparent opacity={0.9} />
          </mesh>
        </group>
      ) : null}

      {/* 「現在地」の案内板 */}
      {item.kind === "youarehere" ? (
        <group {...handlers} rotation={[0, -0.3, 0]}>
          <mesh position={[0, -1.6, 0]}>
            <cylinderGeometry args={[0.08, 0.1, 2.4, 8]} />
            <meshStandardMaterial color="#57534E" roughness={0.85} />
          </mesh>
          <mesh>
            <boxGeometry args={[2.6, 1.7, 0.12]} />
            <meshStandardMaterial color="#0F172A" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.08]}>
            <boxGeometry args={[2.3, 1.4, 0.02]} />
            <meshStandardMaterial
              color="#134E4A"
              roughness={0.5}
              emissive={item.color}
              emissiveIntensity={0.25}
            />
          </mesh>
          {/* 「ここ」を指す矢印 */}
          <mesh position={[-0.3, -0.15, 0.12]} rotation={[Math.PI / 2, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.16, 0.4, 12]} />
            <meshStandardMaterial
              color={item.color}
              emissive={item.color}
              emissiveIntensity={1.2}
            />
          </mesh>
          <mesh position={[-0.62, -0.15, 0.12]}>
            <boxGeometry args={[0.5, 0.07, 0.02]} />
            <meshStandardMaterial
              color={item.color}
              emissive={item.color}
              emissiveIntensity={1.2}
            />
          </mesh>
          <mesh ref={blinkRef} position={[0.1, -0.15, 0.14]} raycast={() => null}>
            <sphereGeometry args={[0.13, 10, 10]} />
            <meshBasicMaterial color={item.color} transparent opacity={0.9} />
          </mesh>
        </group>
      ) : null}

      {item.kind === "probe" ? (
        <group {...handlers} rotation={[0.3, 0.5, 0.2]}>
          <mesh>
            <boxGeometry args={[0.9, 0.7, 0.9]} />
            <meshStandardMaterial color="#A8A29E" metalness={0.7} roughness={0.55} />
          </mesh>
          {/* パラボラアンテナ */}
          <mesh position={[0, 0.9, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[1.1, 0.7, 20, 1, true]} />
            <meshStandardMaterial
              color="#D6D3D1"
              metalness={0.5}
              roughness={0.6}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[1.3, -0.1, 0]}>
            <boxGeometry args={[1.6, 0.05, 0.6]} />
            <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh ref={blinkRef} position={[-0.6, 0.1, 0.5]} raycast={() => null}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshBasicMaterial color="#F87171" transparent opacity={0.8} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
}

export function Discoveries({
  collected,
  seenDiscoveries,
  canPickUp,
  locale,
  onCollect,
  onOpen,
  onHover,
}: {
  collected: string[];
  seenDiscoveries: string[];
  canPickUp: boolean;
  locale: Locale;
  onCollect: (id: string) => void;
  onOpen: (id: string) => void;
  onHover: (hovering: boolean) => void;
}) {
  return (
    <group>
      {discoveries.map((item) =>
        item.kind === "fragment" ? (
          <Fragment
            key={item.id}
            item={item}
            collected={collected.includes(item.id)}
            canPickUp={canPickUp}
            onCollect={() => onCollect(item.id)}
          />
        ) : (
          <Interactable
            key={item.id}
            item={item}
            seen={seenDiscoveries.includes(item.id)}
            locale={locale}
            onOpen={() => onOpen(item.id)}
            onHover={onHover}
          />
        ),
      )}
    </group>
  );
}
