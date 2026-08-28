"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useCallback, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useHover } from "@/components/journey/HoverProvider";
import { useJourney } from "@/components/journey/JourneyProvider";
import {
  useIsSmallScreen,
  usePrefersReducedMotion,
} from "@/hooks/useMediaQuery";
import { usePageVisible } from "@/hooks/usePageVisible";
import { INTRO_POSITION } from "@/lib/scene";
import { SPACE_CANVAS_ID } from "./SpaceCanvasId";
import type { PlanetId } from "@/types/content";
import type { DecorBody } from "@/lib/decorations";
import type { PhenomenonId } from "@/content/phenomena";
import type { RideId } from "@/content/rides";
import { Attractions } from "./Attractions";
import { BlackHole } from "./BlackHole";
import { Constellations } from "./Constellations";
import { Decorations } from "./Decorations";
import { Discoveries } from "./Discoveries";
import { MeteorShower } from "./MeteorShower";
import { Effects } from "./Effects";
import { FlightControls, type FlightTelemetry } from "./FlightControls";
import { Nebula } from "./Nebula";
import { SolarSystem } from "./SolarSystem";
import { SpaceDust } from "./SpaceDust";
import { Spacecraft } from "./Spacecraft";
import { Phenomena } from "./Phenomena";
import { ShopPlanet } from "./ShopPlanet";
import { StarField } from "./StarField";
import { TownGags } from "./TownGags";
import { Sun } from "./Sun";
import { Villagers } from "./Villagers";
import { TravelCamera } from "./TravelCamera";
import { WarpStreaks } from "./WarpStreaks";

export function SpaceCanvas({
  observe,
  onTelemetry,
  onCollect,
  onOpenDiscovery,
  onMeteorShower,
  onPlanetTouch,
  onBoundary,
  onIdle,
  onTalk,
  greeted,
  onWarp,
  onTouchMinor,
  onOpenPhenomenon,
  onWormhole,
  onBoard,
  onRideEnd,
}: {
  observe: boolean;
  onTelemetry: (telemetry: FlightTelemetry) => void;
  onCollect: (id: string) => void;
  onOpenDiscovery: (id: string) => void;
  onMeteorShower: () => void;
  onPlanetTouch: (id: PlanetId) => void;
  onBoundary: () => void;
  onIdle: () => void;
  onTalk: (id: string) => void;
  greeted: string[];
  onWarp: () => void;
  onTouchMinor: (body: DecorBody) => void;
  onOpenPhenomenon: (id: PhenomenonId) => void;
  onWormhole: () => void;
  onBoard: (id: RideId) => void;
  onRideEnd: () => void;
}) {
  const {
    view,
    activePlanet,
    travelToken,
    skipToken,
    transition,
    isTraveling,
    visited,
    docked,
    flightResume,
    riding,
    locale,
    collected,
    ship,
    setShop,
    selectPlanet,
    arrive,
    openDiscovery,
  } = useJourney();
  const { hovered, setHovered } = useHover();
  const reducedMotion = usePrefersReducedMotion();
  const isSmall = useIsSmallScreen();
  const visible = usePageVisible();
  const [pointer, setPointer] = useState<"default" | "pointer">("default");
  /**
   * 描画品質の段階。2 = Bloom あり高品質、1 = Bloom 控えめ、0 = 後処理なし。
   * 実測のフレームレートに応じて自動的に落とし、
   * 要件 §11.1 の目標FPS（PC 50 / スマートフォン 30）を守る。
   */
  const [tier, setTier] = useState(isSmall ? 1 : 2);

  const shipTargetRef = useRef(new THREE.Vector3(0, -1.1, 10));
  const shipQuaternionRef = useRef(new THREE.Quaternion());
  const bankRef = useRef(0);

  const flying = view === "flight";
  const starCount = isSmall ? 2600 : 5200;
  const dustCount = isSmall ? 420 : 900;
  const segments = isSmall ? 48 : 96;

  const canvasClassName =
    view === "planet" || (flying && docked)
      ? "fixed inset-x-0 top-0 h-[42svh] md:bottom-0 md:h-auto"
      : "fixed inset-0";

  const gl = useMemo(
    () => ({
      antialias: false, // 後処理側でマルチサンプリングするため二重にかけない
      powerPreference: "high-performance" as const,
      alpha: false,
    }),
    [],
  );

  const handleDecline = useCallback(() => {
    setTier((current) => Math.max(current - 1, 0));
  }, []);

  return (
    <div
      id={SPACE_CANVAS_ID}
      className={`${canvasClassName} z-0 touch-none`}
      style={{ cursor: pointer }}
      aria-hidden="true"
    >
      <Canvas
        /*
         * 画質優先で dpr の上限を上げている。
         * 下の PerformanceMonitor が実測FPSを見て自動的に落とすため、
         * 非力な端末が張り付くことはない。
         */
        dpr={[1, isSmall ? 1.5 : 2]}
        /*
         * 要件 §11.1: 画面が非表示のときは継続レンダリングを停止する。
         * "never" ではなく "demand" にしているのは、visibilityState を常に
         * hidden として返す埋め込みブラウザ・WebView で画面が真っ黒のまま
         * 残るのを避けるため。demand なら毎フレームの描画は止まる。
         */
        frameloop={visible ? "always" : "demand"}
        gl={gl}
        camera={{
          fov: 50,
          near: 0.1,
          far: 4000,
          position: INTRO_POSITION,
        }}
      >
        <color attach="background" args={["#000105"]} />
        {/*
          全体を明るく、影側も沈みきらないようにする。
          主光源は少し暖色、反対側から冷たい弱い光を当てて、
          惑星の暗部が真っ黒にならないようにしている。
        */}
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[60, 42, 54]}
          intensity={2.5}
          color="#FFF4E0"
        />
        <directionalLight
          position={[-50, -20, -40]}
          intensity={0.6}
          color="#9DC4FF"
        />

        <PerformanceMonitor
          onDecline={handleDecline}
          flipflops={2}
          onFallback={() => setTier(0)}
        />

        <Suspense fallback={null}>
          <Nebula reducedMotion={reducedMotion} />
          <StarField count={starCount} reducedMotion={reducedMotion} />
          <Constellations locale={locale} />
          <Sun reducedMotion={reducedMotion} />
          <BlackHole locale={locale} reducedMotion={reducedMotion} />
          <SpaceDust count={dustCount} reducedMotion={reducedMotion} />
          <Decorations
            segments={segments}
            reducedMotion={reducedMotion}
            onTouchMinor={onTouchMinor}
            onHover={(hovering) =>
              setPointer(hovering ? "pointer" : "default")
            }
          />

          <SolarSystem
            activePlanet={docked ?? activePlanet}
            hoveredPlanet={hovered}
            visited={visited}
            segments={segments}
            reducedMotion={reducedMotion}
            observe={observe}
            showRoutes={!flying}
            showLabels={view === "map" || (flying && !docked)}
            locale={locale}
            onSelect={(id) => selectPlanet(id)}
            onTouch={onPlanetTouch}
            onHover={(id) => {
              setHovered(id);
              setPointer(id ? "pointer" : "default");
            }}
          />

          <Spacecraft
            style={ship}
            targetRef={shipTargetRef}
            orientationRef={shipQuaternionRef}
            bankRef={bankRef}
            piloted={flying}
            reducedMotion={reducedMotion}
            traveling={isTraveling}
            onSelect={() => openDiscovery("founder-log")}
            onHover={(hovering) => setPointer(hovering ? "pointer" : "default")}
          />

          <Discoveries
            collected={collected}
            seenDiscoveries={collected}
            canPickUp={flying && !docked}
            locale={locale}
            onCollect={onCollect}
            onOpen={onOpenDiscovery}
            onHover={(hovering) =>
              setPointer(hovering ? "pointer" : "default")
            }
          />

          <Phenomena
            locale={locale}
            reducedMotion={reducedMotion}
            visitedPlanets={visited}
            onOpen={onOpenPhenomenon}
            onHover={(hovering) =>
              setPointer(hovering ? "pointer" : "default")
            }
          />

          <Attractions
            locale={locale}
            onBoard={onBoard}
            onHover={(hovering) =>
              setPointer(hovering ? "pointer" : "default")
            }
          />

          <ShopPlanet
            locale={locale}
            onOpen={() => setShop(true)}
            onHover={(hovering) =>
              setPointer(hovering ? "pointer" : "default")
            }
          />

          <Villagers
            locale={locale}
            greeted={greeted}
            onTalk={onTalk}
            onHover={(hovering) =>
              setPointer(hovering ? "pointer" : "default")
            }
          />

          {/* 街のあちこちで勝手に起きていること。触れないし、意味もない */}
          {!reducedMotion ? <TownGags locale={locale} /> : null}

          <MeteorShower enabled={!reducedMotion} onStart={onMeteorShower} />

          <WarpStreaks
            intensity={1}
            enabled={isTraveling && !reducedMotion && view === "planet"}
          />

          {flying ? (
            <FlightControls
              active={flying}
              paused={docked !== null}
              reducedMotion={reducedMotion}
              shipTargetRef={shipTargetRef}
              shipQuaternionRef={shipQuaternionRef}
              bankRef={bankRef}
              onTelemetry={onTelemetry}
              onBoundary={onBoundary}
              onIdle={onIdle}
              onWarp={onWarp}
              onWormhole={onWormhole}
              greeted={greeted}
              resume={flightResume}
              riding={riding}
              onBoard={onBoard}
              onRideEnd={onRideEnd}
            />
          ) : (
            <TravelCamera
              view={view}
              activePlanet={activePlanet}
              travelToken={travelToken}
              skipToken={skipToken}
              instant={transition === "instant" || reducedMotion}
              panelOffset={!isSmall && view === "planet"}
              onArrive={arrive}
              shipTargetRef={shipTargetRef}
            />
          )}

          {tier > 0 && !reducedMotion ? (
            <Effects quality={tier >= 2 ? "high" : "medium"} />
          ) : null}
        </Suspense>
      </Canvas>
    </div>
  );
}
