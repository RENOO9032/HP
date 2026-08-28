"use client";

import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { villagers, type Villager } from "@/content/villagers";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/content";

/**
 * 名前が出て、話しかけられるようになる距離。
 * 22人が散らばっているので、遠くからでも「誰かいる」と分かる必要がある。
 */
const GREET_DISTANCE = 55;
const FADE_DISTANCE = 165;
/** これより遠い住民は、動かす意味がないので計算を止める */
const SIMULATE_DISTANCE = 240;

const SHAPE: Record<
  Villager["shape"],
  { body: [number, number, number]; eye: number; height: number }
> = {
  round: { body: [1, 1, 1], eye: 0.27, height: 0.95 },
  tall: { body: [0.82, 1.28, 0.82], eye: 0.24, height: 1.15 },
  blob: { body: [1.22, 0.82, 1.15], eye: 0.29, height: 0.85 },
};

/**
 * 住人の体。全員この形で、色と背丈だけ違う。
 * 何をしているかは、まわりに置く小道具と動きで見せる。
 */
function Body({ villager }: { villager: Villager }) {
  const shape = SHAPE[villager.shape];
  return (
    <>
      <mesh>
        <sphereGeometry args={[0.95, 28, 24]} />
        <meshStandardMaterial
          color={villager.body}
          roughness={0.55}
          metalness={0.04}
        />
      </mesh>
      <mesh position={[0, -0.22, 0.52]} scale={[0.6, 0.48, 0.3]}>
        <sphereGeometry args={[0.95, 20, 16]} />
        <meshStandardMaterial
          color="#FFFFFF"
          roughness={0.85}
          transparent
          opacity={0.32}
        />
      </mesh>

      {[-0.33, 0.33].map((x) => (
        <group key={x} position={[x, 0.17, 0.73]}>
          <mesh>
            <sphereGeometry args={[shape.eye, 20, 18]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, shape.eye * 0.62]}>
            <sphereGeometry args={[shape.eye * 0.55, 16, 14]} />
            <meshStandardMaterial color="#0B1220" roughness={0.25} />
          </mesh>
          <mesh position={[shape.eye * 0.2, shape.eye * 0.26, shape.eye]}>
            <sphereGeometry args={[shape.eye * 0.19, 10, 10]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>
      ))}

      <mesh position={[0, -0.28, 0.8]} rotation={[0.2, 0, 0]}>
        <torusGeometry args={[0.16, 0.042, 8, 18, Math.PI]} />
        <meshStandardMaterial color="#0B1220" roughness={0.5} />
      </mesh>

      {[-0.54, 0.54].map((x) => (
        <mesh key={x} position={[x, -0.13, 0.6]} scale={[1, 0.7, 0.4]}>
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshBasicMaterial color="#FDA4AF" transparent opacity={0.55} />
        </mesh>
      ))}

      {[-0.28, 0.28].map((x, index) => (
        <group key={x} rotation={[0, 0, index === 0 ? 0.28 : -0.28]}>
          <mesh position={[x, 1.0, 0]}>
            <cylinderGeometry args={[0.032, 0.042, 0.66, 8]} />
            <meshStandardMaterial color={villager.body} roughness={0.6} />
          </mesh>
          <mesh position={[x, 1.38, 0]}>
            <sphereGeometry args={[0.13, 14, 12]} />
            <meshStandardMaterial
              color={villager.accent}
              emissive={villager.accent}
              emissiveIntensity={2.4}
            />
          </mesh>
        </group>
      ))}

      <mesh position={[0.92, -0.16, 0.14]} rotation={[0, 0, -0.7]}>
        <capsuleGeometry args={[0.1, 0.36, 6, 12]} />
        <meshStandardMaterial color={villager.body} roughness={0.6} />
      </mesh>
    </>
  );
}

/** ちいさな持ち物・落とし物に使う共通の形 */
function Junk({
  index,
  color,
}: {
  index: number;
  color: string;
}) {
  const shapes = [
    <dodecahedronGeometry key="a" args={[0.16, 0]} />,
    <boxGeometry key="b" args={[0.1, 0.28, 0.06]} />,
    <sphereGeometry key="c" args={[0.15, 10, 8]} />,
    <torusGeometry key="d" args={[0.12, 0.05, 6, 12]} />,
    <coneGeometry key="e" args={[0.13, 0.24, 6]} />,
  ];
  return (
    <mesh raycast={() => null}>
      {shapes[index % shapes.length]}
      <meshStandardMaterial color={color} roughness={0.85} flatShading />
    </mesh>
  );
}

function VillagerFigure({
  villager,
  locale,
  greeted,
  onTalk,
  onHover,
}: {
  villager: Villager;
  locale: Locale;
  greeted: boolean;
  onTalk: () => void;
  onHover: (hovering: boolean) => void;
}) {
  const camera = useThree((state) => state.camera);
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const armRef = useRef<THREE.Group>(null);
  const propRef = useRef<THREE.Group>(null);
  const orbitRef = useRef<THREE.Group>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const clock = useRef(Math.random() * 10);
  const nearAmount = useRef(0);
  /** ラグ用。カメラの位置を3秒遅れで覚えておく */
  const laggedTarget = useRef(new THREE.Vector3(0, 0, 100));
  const lagTimer = useRef(0);
  const home = useMemo(
    () => new THREE.Vector3(...villager.position),
    [villager.position],
  );
  const shape = SHAPE[villager.shape];

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    clock.current += delta;
    const group = groupRef.current;
    if (!group) return;
    const time = clock.current;

    /*
     * 遠くの住民は、動かしても誰も見ていない。
     * 22人ぶんの計算を毎フレーム回すのは無駄なので、
     * 一定距離より遠ければ位置だけ置いて切り上げる。
     */
    if (camera.position.distanceTo(home) > SIMULATE_DISTANCE) {
      group.position.copy(home);
      if (tagRef.current) tagRef.current.style.opacity = "0";
      return;
    }

    /*
     * 住人ごとの振る舞い。
     * 話しかけなくても、見ただけで何をしているか分かるようにする。
     */
    switch (villager.behaviour) {
      case "drift": {
        // 靴を履き忘れて、ずっと流されている。
        // 一定周期でゆっくり向きが変わり、たまに何かにぶつかって跳ねる。
        const t = time * 0.06;
        group.position.set(
          home.x + Math.sin(t) * 26 + Math.sin(t * 2.3) * 6,
          home.y + Math.sin(t * 0.7) * 9,
          home.z + Math.cos(t * 1.1) * 22,
        );
        group.rotation.z = Math.sin(time * 0.4) * 0.5;
        group.rotation.x = Math.cos(time * 0.31) * 0.35;
        break;
      }
      case "stuck": {
        // 足は床から離れない。上半身だけが動く。
        group.position.copy(home);
        if (bodyRef.current) {
          bodyRef.current.rotation.z = Math.sin(time * 1.6) * 0.22;
          bodyRef.current.position.y = Math.abs(Math.sin(time * 1.6)) * 0.12;
        }
        break;
      }
      case "solar": {
        // 日陰に入ると止まる。ここでは周期的に日陰へ入る扱いにしている。
        const lit = Math.sin(time * 0.24) > -0.2;
        group.position.copy(home);
        group.position.y += lit ? Math.abs(Math.sin(time * 4)) * 0.5 : 0;
        if (bodyRef.current) {
          bodyRef.current.rotation.z = lit ? Math.sin(time * 6) * 0.2 : 0;
        }
        if (armRef.current) {
          armRef.current.rotation.z = lit
            ? -0.4 + Math.sin(time * 9) * 0.9
            : -0.2;
        }
        break;
      }
      case "door": {
        // 壁の前で待っている。ときどき一歩近づいて、また戻る。
        const nudge = Math.max(Math.sin(time * 0.5), 0) ** 6;
        group.position.copy(home);
        group.position.z += nudge * 0.5;
        break;
      }
      case "nav": {
        // ナビを見ながら、その場でゆっくり回っている。
        group.position.copy(home);
        group.position.y += Math.sin(time * 0.9) * 0.2;
        group.rotation.y = time * 0.5;
        break;
      }
      case "lag": {
        // 3秒前のカメラ位置を向く。本人が遅いだけで、通信のせいではない
        group.position.copy(home);
        group.position.y += Math.sin(time * 0.9) * 0.3;
        lagTimer.current += delta;
        if (lagTimer.current > 3) {
          lagTimer.current = 0;
          laggedTarget.current.copy(camera.position);
        }
        const wanted = Math.atan2(
          laggedTarget.current.x - home.x,
          laggedTarget.current.z - home.z,
        );
        // 向きを変えるのもゆっくり
        group.rotation.y +=
          (wanted - group.rotation.y) * Math.min(delta * 0.6, 1);
        break;
      }
      case "telescope": {
        // 望遠鏡を空へ向けていくので、体ごと少しずつ上を向く
        group.position.copy(home);
        group.position.y += Math.sin(time * 0.6) * 0.2;
        group.rotation.y = Math.atan2(
          camera.position.x - home.x,
          camera.position.z - home.z,
        );
        if (bodyRef.current) {
          bodyRef.current.rotation.x = -0.25 + Math.sin(time * 0.25) * 0.18;
        }
        break;
      }
      case "petRock": {
        // 紐を引っぱっては、動かないので戻される
        const tug = Math.max(Math.sin(time * 0.9), 0) ** 3;
        group.position.copy(home);
        group.position.x -= tug * 0.5;
        group.position.y += Math.sin(time * 0.9) * 0.2;
        group.rotation.y = Math.atan2(
          camera.position.x - home.x,
          camera.position.z - home.z,
        );
        if (bodyRef.current) bodyRef.current.rotation.z = tug * 0.35;
        break;
      }
      case "baker": {
        // 周回しているパンを目で追っている
        group.position.copy(home);
        group.position.y += Math.sin(time * 0.9) * 0.25;
        group.rotation.y = time * 0.5;
        if (bodyRef.current) {
          bodyRef.current.rotation.x = -0.3 + Math.sin(time * 0.5) * 0.12;
        }
        break;
      }
      case "pockets": {
        // ポケットに手を突っこんでは、違うものを出している
        group.position.copy(home);
        group.position.y += Math.sin(time * 0.9) * 0.25;
        group.rotation.y = Math.atan2(
          camera.position.x - home.x,
          camera.position.z - home.z,
        );
        const dig = Math.sin(time * 2.2);
        if (armRef.current) armRef.current.rotation.z = -0.2 + dig * 0.8;
        if (bodyRef.current) bodyRef.current.rotation.z = dig * 0.12;
        break;
      }
      case "gloves": {
        // 落とすたびに、少しびくっとする
        group.position.copy(home);
        group.position.y += Math.sin(time * 0.9) * 0.25;
        group.rotation.y = Math.atan2(
          camera.position.x - home.x,
          camera.position.z - home.z,
        );
        const drop = Math.max(Math.sin(time * 1.4), 0) ** 8;
        if (bodyRef.current) {
          bodyRef.current.rotation.x = drop * 0.4;
          bodyRef.current.position.y = -drop * 0.15;
        }
        if (armRef.current) armRef.current.rotation.z = -0.9 + drop * 1.4;
        break;
      }
      case "litter": {
        // 投げる動作。振りかぶって、放る
        group.position.copy(home);
        group.position.y += Math.sin(time * 0.7) * 0.2;
        const throwPhase = (time * 0.4) % 1;
        const windUp = throwPhase < 0.7 ? throwPhase / 0.7 : 0;
        const release = throwPhase >= 0.7 ? (throwPhase - 0.7) / 0.3 : 0;
        if (armRef.current) {
          armRef.current.rotation.z = -0.3 - windUp * 1.6 + release * 2.6;
        }
        if (bodyRef.current) bodyRef.current.rotation.z = windUp * 0.2 - release * 0.3;
        break;
      }
      case "orbit": {
        // 帰ろうとして、そのまま軌道に乗ってしまっている。
        // 90分で1周のつもりだが、見ていて分かるよう40秒で1周にしている。
        const angle = time * 0.157;
        group.position.set(
          home.x + Math.cos(angle) * 16,
          home.y + Math.sin(angle * 0.5) * 3,
          home.z + Math.sin(angle) * 16,
        );
        // 進行方向を向く
        group.rotation.y = -angle + Math.PI / 2;
        break;
      }
      case "torque": {
        // ネジではなく本人が回る。固定するものが何もない
        group.position.copy(home);
        group.position.y += Math.sin(time * 0.9) * 0.2;
        group.rotation.z = time * 1.1;
        break;
      }
      case "recoil": {
        // 押した反動で下がり、戻ってきて、また押す
        const cycle = (time * 0.35) % 1;
        const push = cycle < 0.12 ? cycle / 0.12 : 0;
        const back = cycle >= 0.12 ? 1 - (cycle - 0.12) / 0.88 : 0;
        group.position.copy(home);
        group.position.z -= back * 4.2 - push * 0.5;
        group.rotation.y = Math.atan2(
          camera.position.x - home.x,
          camera.position.z - home.z,
        );
        if (armRef.current) armRef.current.rotation.z = -0.3 - push * 1.2;
        break;
      }
      case "siren": {
        // ベルは激しく鳴っているが、真空なので音はしない
        group.position.copy(home);
        group.position.y += Math.sin(time * 0.9) * 0.2;
        group.rotation.y = Math.atan2(
          camera.position.x - home.x,
          camera.position.z - home.z,
        );
        if (propRef.current) {
          propRef.current.rotation.z = Math.sin(time * 26) * 0.5;
        }
        break;
      }
      case "tape": {
        // 穴を見つけては、テープを貼っている
        group.position.copy(home);
        group.position.y += Math.sin(time * 0.8) * 0.25;
        group.rotation.y = Math.atan2(
          camera.position.x - home.x,
          camera.position.z - home.z,
        );
        if (armRef.current) {
          const pat = Math.max(Math.sin(time * 2.6), 0) ** 2;
          armRef.current.rotation.z = -0.2 - pat * 1.1;
        }
        break;
      }
      case "coriolis": {
        // 投げたボールが必ず横へ曲がる
        group.position.copy(home);
        group.position.y += Math.sin(time * 0.9) * 0.2;
        group.rotation.y = Math.atan2(
          camera.position.x - home.x,
          camera.position.z - home.z,
        );
        const phase = (time * 0.32) % 1;
        if (armRef.current) {
          armRef.current.rotation.z =
            phase < 0.18 ? -0.3 - (phase / 0.18) * 1.5 : -0.3;
        }
        if (propRef.current) {
          const child = propRef.current.children[0];
          if (child) {
            // まっすぐ投げたつもりが、右へ流れて戻ってくる
            child.position.set(
              -0.8 + phase * 5 - phase * phase * 4.2,
              0.2 + Math.sin(phase * Math.PI) * 1.4,
              1.2 + phase * 3.2,
            );
          }
        }
        break;
      }
      case "radiator": {
        // 暑いので、ずっと扇いでいる
        group.position.copy(home);
        group.position.y += Math.sin(time * 0.9) * 0.2;
        group.rotation.y = Math.atan2(
          camera.position.x - home.x,
          camera.position.z - home.z,
        );
        if (armRef.current) armRef.current.rotation.z = Math.sin(time * 7) * 0.9;
        break;
      }
      case "lightlag": {
        // 遠くへ手を振って、そのあとじっと待つ。20分の1往復を40秒にしている
        const cycle = (time * 0.025) % 1;
        const waving = cycle < 0.12;
        group.position.copy(home);
        group.position.y += Math.sin(time * 0.9) * 0.2;
        group.rotation.y = 0.6;
        if (armRef.current) {
          armRef.current.rotation.z = waving
            ? -0.9 + Math.sin(time * 8) * 0.8
            : -0.2;
        }
        break;
      }
      case "soup": {
        // 逃げていくスープを追いかけている
        const t = time * 0.5;
        const soupX = home.x + Math.cos(t) * 3.2;
        const soupZ = home.z + Math.sin(t * 1.3) * 3.2;
        // 本人はいつも少し後ろ
        group.position.set(
          home.x + Math.cos(t - 0.7) * 3.2,
          home.y + Math.sin(time * 0.9) * 0.2,
          home.z + Math.sin((t - 0.7) * 1.3) * 3.2,
        );
        group.rotation.y = Math.atan2(
          soupX - group.position.x,
          soupZ - group.position.z,
        );
        if (armRef.current) armRef.current.rotation.z = -1.1;
        break;
      }
      case "calendar": {
        // カレンダーを何度もめくっている
        group.position.copy(home);
        group.position.y += Math.sin(time * 0.9) * 0.2;
        group.rotation.y = Math.atan2(
          camera.position.x - home.x,
          camera.position.z - home.z,
        );
        if (propRef.current) {
          propRef.current.rotation.x = -Math.abs(Math.sin(time * 1.8)) * 1.9;
        }
        break;
      }
      default: {
        group.position.copy(home);
        group.position.y += Math.sin(time * 0.9) * 0.3;
        // 来た人の方を向く
        group.rotation.y = Math.atan2(
          camera.position.x - home.x,
          camera.position.z - home.z,
        );
      }
    }

    // 小道具のアニメーション
    if (orbitRef.current) orbitRef.current.rotation.y += delta * 0.5;
    if (propRef.current) {
      switch (villager.behaviour) {
        case "telescope":
          // 望遠鏡を逆から覗いている。ゆっくり空を追う。
          propRef.current.rotation.x = -0.5 + Math.sin(time * 0.25) * 0.25;
          break;
        case "pockets":
          // ポケットから出したものが、順に浮かんで離れていく
          propRef.current.children.forEach((child, index) => {
            const phase = (time * 0.35 + index * 0.6) % 1;
            child.position.set(
              0.6 + phase * 1.9,
              -0.2 + phase * 1.5,
              0.3 + Math.sin(phase * 6 + index) * 0.3,
            );
            child.rotation.x = phase * 6;
            child.rotation.y = phase * 4;
            const material = (child as THREE.Mesh)
              .material as THREE.MeshStandardMaterial;
            material.opacity = 1 - phase;
            material.transparent = true;
          });
          break;
        case "gloves":
          // 落とした食材が、ゆっくり下へ流れていく
          propRef.current.children.forEach((child, index) => {
            const phase = (time * 0.22 + index * 0.4) % 1;
            child.position.set(
              0.4 + Math.sin(index) * 0.5,
              0.4 - phase * 2.6,
              0.5 + Math.cos(index * 2) * 0.4,
            );
            child.rotation.z = phase * 5;
          });
          break;
        case "litter":
          // 投げたものがブラックホールへ吸い込まれていく
          propRef.current.children.forEach((child, index) => {
            const phase = (time * 0.4 + index * 0.33) % 1;
            child.position.set(
              (1 - phase) * (2.5 + index),
              (1 - phase) * 1.2,
              (1 - phase) * -3.4,
            );
            child.scale.setScalar(1 - phase * 0.9);
          });
          break;
      }
    }

    const distance = camera.position.distanceTo(group.position);
    nearAmount.current = THREE.MathUtils.lerp(
      nearAmount.current,
      distance < GREET_DISTANCE ? 1 : 0,
      Math.min(delta * 3, 1),
    );

    /*
     * 手を振るのは、両手が空いていて、待つ余裕のある人だけ。
     * 何かをしている人（ポケットを探す・投げる・落とす）は、
     * それぞれの動作で腕を使っているので、ここでは触らない。
     */
    const waves =
      villager.behaviour === "idle" ||
      villager.behaviour === "drift" ||
      villager.behaviour === "door";
    if (armRef.current && waves) {
      const excitement = 0.3 + nearAmount.current;
      armRef.current.rotation.z =
        -0.4 + Math.sin(time * (3 + excitement * 5)) * (0.4 + excitement * 0.45);
    }

    const bounces =
      villager.behaviour === "idle" ||
      villager.behaviour === "lag" ||
      villager.behaviour === "drift" ||
      villager.behaviour === "nav" ||
      villager.behaviour === "door";
    if (bodyRef.current && bounces) {
      const bounce = 1 + Math.sin(time * 2.4) * 0.03;
      bodyRef.current.scale.set(
        shape.body[0] / bounce,
        shape.body[1] * bounce,
        shape.body[2] / bounce,
      );
    }

    if (tagRef.current) {
      /*
       * 街の中では10人以上が同時に見える。全員の名札を同じ濃さで出すと
       * 画面が名前だらけになるので、話しかけられる距離の人だけをはっきり出し、
       * それより遠い人は「あそこにも誰かいる」程度に薄くする。
       */
      const fade =
        1 -
        THREE.MathUtils.smoothstep(distance, GREET_DISTANCE + 14, FADE_DISTANCE);
      const closeEnough = distance < GREET_DISTANCE;
      const visibility = fade * (closeEnough ? 1 : 0.4);
      tagRef.current.style.opacity = `${visibility}`;
      tagRef.current.style.pointerEvents = closeEnough ? "auto" : "none";
    }
  });

  const handlers = {
    onPointerDown: (event: { stopPropagation: () => void }) => {
      event.stopPropagation();
      onTalk();
    },
    onPointerOver: (event: { stopPropagation: () => void }) => {
      event.stopPropagation();
      onHover(true);
    },
    onPointerOut: () => onHover(false),
  };

  return (
    <group ref={groupRef}>
      <Html
        center
        position={[0, shape.height + 1.6, 0]}
        zIndexRange={[11, 0]}
        style={{ userSelect: "none" }}
      >
        <div ref={tagRef} style={{ opacity: 0, transition: "opacity 140ms" }}>
          <button
            type="button"
            onClick={onTalk}
            onPointerOver={() => onHover(true)}
            onPointerOut={() => onHover(false)}
            className="flex items-center gap-1.5 rounded-full border-2 px-3 py-1 font-display text-[10px] font-bold whitespace-nowrap backdrop-blur-sm transition-transform duration-200 hover:scale-110"
            style={{
              borderColor: villager.body,
              color: villager.accent,
              background: "rgba(2,4,10,0.78)",
              boxShadow: `0 0 18px ${villager.body}55`,
            }}
          >
            <span
              aria-hidden="true"
              className={greeted ? "" : "animate-pulse-soft"}
              style={{ color: villager.body }}
            >
              ●
            </span>
            {t(villager.name, locale)}
          </button>
        </div>
      </Html>

      <mesh {...handlers} position={[0, 0.2, 0]}>
        <sphereGeometry args={[2.1, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <group ref={bodyRef} scale={shape.body}>
        <Body villager={villager} />
        {/* 振っている手。止まっている人だけ動く */}
        <group ref={armRef} position={[-0.84, 0.12, 0.18]}>
          <mesh position={[-0.26, 0.2, 0]} rotation={[0, 0, 0.5]}>
            <capsuleGeometry args={[0.1, 0.38, 6, 12]} />
            <meshStandardMaterial color={villager.body} roughness={0.6} />
          </mesh>
        </group>
      </group>

      {/* ── ここから、その人だけの小道具 ───────────────── */}

      {/* マグ: 床に落ちた設定パネル。手は届かない */}
      {villager.behaviour === "stuck" ? (
        <>
          <mesh position={[0.5, -1.6, 0.6]} rotation={[1.3, 0.3, 0]} raycast={() => null}>
            <boxGeometry args={[0.5, 0.36, 0.05]} />
            <meshStandardMaterial
              color="#1E293B"
              emissive={villager.accent}
              emissiveIntensity={0.5}
            />
          </mesh>
          {/* 重たそうな靴 */}
          {[-0.32, 0.32].map((x) => (
            <mesh key={x} position={[x, -1.15, 0.1]} raycast={() => null}>
              <boxGeometry args={[0.34, 0.26, 0.5]} />
              <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.4} />
            </mesh>
          ))}
        </>
      ) : null}

      {/* メテオ: 紐でつないだ隕石。一切動かない */}
      {villager.behaviour === "petRock" ? (
        <group position={[1.9, -1.1, 0.6]}>
          <mesh raycast={() => null}>
            <dodecahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial color="#8B8578" roughness={1} flatShading />
          </mesh>
          {/* 紐 */}
          <mesh position={[-0.95, 0.55, -0.3]} rotation={[0, 0, -0.6]} raycast={() => null}>
            <cylinderGeometry args={[0.02, 0.02, 1.9, 6]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.9} />
          </mesh>
        </group>
      ) : null}

      {/* パン: 逃げたパンが周回している */}
      {villager.behaviour === "baker" ? (
        <group ref={orbitRef}>
          {[0, 1, 2, 3, 4].map((index) => {
            const angle = (index / 5) * Math.PI * 2;
            const radius = 2.4 + (index % 3) * 0.7;
            return (
              <mesh
                key={index}
                position={[
                  Math.cos(angle) * radius,
                  Math.sin(index * 1.7) * 0.9,
                  Math.sin(angle) * radius,
                ]}
                rotation={[index, index * 0.6, 0]}
                raycast={() => null}
              >
                <capsuleGeometry args={[0.19, 0.24, 6, 10]} />
                <meshStandardMaterial color="#E8B672" roughness={0.9} />
              </mesh>
            );
          })}
        </group>
      ) : null}

      {/* テレス: 逆から覗いている望遠鏡 */}
      {villager.behaviour === "telescope" ? (
        <group ref={propRef} position={[0, 0.35, 0.9]}>
          <mesh rotation={[0, 0, 0]} raycast={() => null}>
            <cylinderGeometry args={[0.13, 0.28, 1.5, 14]} />
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
          </mesh>
          {/* 大きい方のレンズが目の側に来ている */}
          <mesh position={[0, -0.8, 0]} raycast={() => null}>
            <cylinderGeometry args={[0.3, 0.3, 0.08, 16]} />
            <meshStandardMaterial color="#7DD3FC" metalness={0.3} roughness={0.15} />
          </mesh>
        </group>
      ) : null}

      {/* ハッチ: ドアだと思っている、ただの壁 */}
      {villager.behaviour === "door" ? (
        <>
          <mesh position={[0, 0, 2.2]} raycast={() => null}>
            <boxGeometry args={[4.4, 3.6, 0.4]} />
            <meshStandardMaterial color="#64748B" roughness={0.8} metalness={0.2} />
          </mesh>
          {/* 本当の入口は、となり */}
          <mesh position={[3.6, -0.2, 2.2]} raycast={() => null}>
            <boxGeometry args={[1.6, 2.6, 0.3]} />
            <meshStandardMaterial
              color="#0F172A"
              emissive="#FEF3C7"
              emissiveIntensity={0.5}
            />
          </mesh>
        </>
      ) : null}

      {/* ポッケ: ポケットから出てくるもの */}
      {villager.behaviour === "pockets" ? (
        <group ref={propRef}>
          {[0, 1, 2, 3, 4].map((index) => (
            <Junk key={index} index={index} color="#CBD5E1" />
          ))}
        </group>
      ) : null}

      {/* ミトン: 落とした食材 */}
      {villager.behaviour === "gloves" ? (
        <>
          <group ref={propRef}>
            {[0, 1, 2].map((index) => (
              <Junk key={index} index={index + 2} color="#FCA5A5" />
            ))}
          </group>
          {/* ぶ厚い手袋 */}
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 1.05, -0.1, 0.35]} raycast={() => null}>
              <sphereGeometry args={[0.26, 12, 10]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.9} />
            </mesh>
          ))}
        </>
      ) : null}

      {/* ミチ: 光っているナビ。一部屋しかない家 */}
      {villager.behaviour === "nav" ? (
        <>
          <mesh position={[0.75, 0.1, 0.6]} rotation={[0.5, 0, 0.2]} raycast={() => null}>
            <boxGeometry args={[0.42, 0.3, 0.05]} />
            <meshStandardMaterial
              color="#0F172A"
              emissive="#4ADE80"
              emissiveIntensity={1.2}
            />
          </mesh>
          <mesh position={[0, -0.4, -3.4]} raycast={() => null}>
            <boxGeometry args={[3.4, 2.6, 3.4]} />
            <meshStandardMaterial color="#475569" roughness={0.85} />
          </mesh>
        </>
      ) : null}

      {/* クロマル: 投げ込んだもの */}
      {villager.behaviour === "litter" ? (
        <group ref={propRef}>
          {[0, 1, 2, 3].map((index) => (
            <Junk key={index} index={index} color="#94A3B8" />
          ))}
        </group>
      ) : null}

      {/* サイレン: 真空で鳴り続けている警報ベル */}
      {villager.behaviour === "siren" ? (
        <group ref={propRef} position={[1.5, 0.9, 0.3]}>
          <mesh raycast={() => null}>
            <sphereGeometry args={[0.42, 16, 12, 0, Math.PI * 2, 0, Math.PI / 1.6]} />
            <meshStandardMaterial
              color="#B45309"
              metalness={0.8}
              roughness={0.35}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, -0.34, 0]} raycast={() => null}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshStandardMaterial color="#78716C" metalness={0.7} />
          </mesh>
        </group>
      ) : null}

      {/* モーメント: 回してもネジが締まらない工具 */}
      {villager.behaviour === "torque" ? (
        <>
          <mesh position={[0.9, -0.1, 0.5]} rotation={[0, 0, 0.5]} raycast={() => null}>
            <boxGeometry args={[0.12, 0.7, 0.12]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.3} />
          </mesh>
          <mesh position={[1.25, -0.45, 0.5]} raycast={() => null}>
            <cylinderGeometry args={[0.14, 0.14, 0.1, 12]} />
            <meshStandardMaterial color="#64748B" metalness={0.9} roughness={0.25} />
          </mesh>
        </>
      ) : null}

      {/* ベクトル: 一度も開いていないドア */}
      {villager.behaviour === "recoil" ? (
        <mesh position={[0, 0, 1.9]} raycast={() => null}>
          <boxGeometry args={[2.2, 3, 0.24]} />
          <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.6} />
        </mesh>
      ) : null}

      {/* ダスト: テープだらけの宇宙服 */}
      {villager.behaviour === "tape" ? (
        <>
          {[
            [0.5, 0.4, 0.7],
            [-0.6, 0.1, 0.65],
            [0.2, -0.5, 0.75],
            [-0.3, 0.6, 0.6],
            [0.7, -0.2, 0.5],
          ].map((offset, index) => (
            <mesh
              key={index}
              position={offset as [number, number, number]}
              rotation={[0, 0, index * 0.7]}
              raycast={() => null}
            >
              <boxGeometry args={[0.42, 0.16, 0.02]} />
              <meshStandardMaterial color="#D6D3D1" roughness={0.95} />
            </mesh>
          ))}
        </>
      ) : null}

      {/* コリオリ: 必ず曲がるボール */}
      {villager.behaviour === "coriolis" ? (
        <group ref={propRef}>
          <mesh raycast={() => null}>
            <sphereGeometry args={[0.22, 14, 12]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.8} />
          </mesh>
        </group>
      ) : null}

      {/* ラジエータ: 着込んだ上着 */}
      {villager.behaviour === "radiator" ? (
        <>
          {[1.06, 1.14, 1.22].map((scale, index) => (
            <mesh key={scale} scale={scale} raycast={() => null}>
              <sphereGeometry args={[0.95, 18, 14]} />
              <meshStandardMaterial
                color={["#B91C1C", "#EA580C", "#A16207"][index]}
                roughness={0.95}
                transparent
                opacity={0.55}
              />
            </mesh>
          ))}
        </>
      ) : null}

      {/* パラドクス: 遠くへ向いたアンテナ */}
      {villager.behaviour === "lightlag" ? (
        <group position={[0, 1.4, 0.4]} rotation={[-0.6, 0.4, 0]}>
          <mesh raycast={() => null}>
            <coneGeometry args={[0.6, 0.4, 18, 1, true]} />
            <meshStandardMaterial
              color="#E2E8F0"
              metalness={0.5}
              roughness={0.5}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ) : null}

      {/* スープ: 逃げていく球 */}
      {villager.behaviour === "soup" ? (
        <mesh position={[0, 0.5, 1.6]} raycast={() => null}>
          <sphereGeometry args={[0.3, 16, 14]} />
          <meshStandardMaterial
            color="#FDBA74"
            roughness={0.15}
            metalness={0.1}
            transparent
            opacity={0.9}
          />
        </mesh>
      ) : null}

      {/* カウント: 何度もめくられるカレンダー */}
      {villager.behaviour === "calendar" ? (
        <group position={[0.85, 0.2, 0.6]}>
          <mesh raycast={() => null}>
            <boxGeometry args={[0.6, 0.7, 0.04]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.9} />
          </mesh>
          <group ref={propRef} position={[0, 0.35, 0.03]}>
            <mesh position={[0, -0.35, 0]} raycast={() => null}>
              <boxGeometry args={[0.58, 0.68, 0.02]} />
              <meshStandardMaterial color="#FEF3C7" roughness={0.9} />
            </mesh>
          </group>
        </group>
      ) : null}

      {/* サン: 頭の上のちいさな集光板 */}
      {villager.behaviour === "solar" ? (
        <mesh position={[0, 1.5, 0]} rotation={[0.3, 0, 0]} raycast={() => null}>
          <boxGeometry args={[0.9, 0.05, 0.6]} />
          <meshStandardMaterial
            color="#1F2937"
            metalness={0.6}
            roughness={0.3}
            emissive="#FDE68A"
            emissiveIntensity={0.35}
          />
        </mesh>
      ) : null}

      <mesh raycast={() => null}>
        <sphereGeometry args={[1.8, 16, 16]} />
        <meshBasicMaterial
          color={villager.accent}
          transparent
          opacity={0.1}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

export function Villagers({
  locale,
  greeted,
  onTalk,
  onHover,
}: {
  locale: Locale;
  greeted: string[];
  onTalk: (id: string) => void;
  onHover: (hovering: boolean) => void;
}) {
  return (
    <group>
      {villagers.map((villager) => (
        <VillagerFigure
          key={villager.id}
          villager={villager}
          locale={locale}
          greeted={greeted.includes(villager.id)}
          onTalk={() => onTalk(villager.id)}
          onHover={onHover}
        />
      ))}
    </group>
  );
}
