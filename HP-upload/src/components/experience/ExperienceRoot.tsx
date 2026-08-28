"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { HoverProvider } from "@/components/journey/HoverProvider";
import {
  JourneyProvider,
  useJourney,
} from "@/components/journey/JourneyProvider";
import { CollectionHUD } from "@/components/ui/CollectionHUD";
import { DiscoveryDialog } from "@/components/ui/DiscoveryDialog";
import { EventToast, type ToastMessage } from "@/components/ui/EventToast";
import { ShipShop } from "@/components/ui/ShipShop";
import { VillagerBook } from "@/components/ui/VillagerBook";
import { VillagerDialog } from "@/components/ui/VillagerDialog";
import { FlightHUD } from "@/components/ui/FlightHUD";
import { IntroOverlay } from "@/components/ui/IntroOverlay";
import { NavigationHUD } from "@/components/ui/NavigationHUD";
import { PlanetPanel } from "@/components/ui/PlanetPanel";
import { StarMap } from "@/components/ui/StarMap";
import { WebGLFallback } from "@/components/ui/WebGLFallback";
import { FRAGMENT_TOTAL, fragments } from "@/content/discoveries";
import {
  getNextPlanetId,
  planetOrder,
  planetsById,
} from "@/content/planets";
import {
  boundaryMessages,
  idleMessages,
  touchResponse,
} from "@/content/humor";
import {
  minorPlanetCopy,
  minorPlanetLine,
  minorPlanetName,
} from "@/content/minorPlanets";
import { decorBodies, type DecorBody } from "@/lib/decorations";
import { phenomena, type PhenomenonId } from "@/content/phenomena";
import { rideCopy, ridesById, type RideId } from "@/content/rides";
import { ui } from "@/content/ui";
import { t } from "@/lib/i18n";
import { useFlightInput } from "@/hooks/useFlightInput";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { spaceAudio } from "@/lib/audio";
import { REDUCED_TRANSITION_MS } from "@/lib/scene";
import type { Locale, PlanetId } from "@/types/content";
import type { FlightTelemetry } from "./FlightControls";
import { SPACE_CANVAS_ID } from "./SpaceCanvasId";

// 要件 §11.1: HTMLのオープニングUIを先に表示し、3Dは遅延ロードする
const SpaceCanvas = dynamic(
  () => import("./SpaceCanvas").then((mod) => mod.SpaceCanvas),
  { ssr: false, loading: () => null },
);

const INITIAL_TELEMETRY: FlightTelemetry = {
  speed: 0,
  nearest: null,
  nearestDistance: Infinity,
  inRange: false,
  guide: null,
};

function previousPlanetId(current: PlanetId): PlanetId {
  const index = planetOrder.indexOf(current);
  return planetOrder[(index - 1 + planetOrder.length) % planetOrder.length];
}

function ExperienceShell() {
  const {
    view,
    activePlanet,
    docked,
    travelToken,
    isTraveling,
    locale,
    collected,
    selectPlanet,
    goToMap,
    goToIntro,
    undock,
    skip,
    collect,
    openDiscovery,
    board,
    getOff,
  } = useJourney();
  const webgl = useWebGLSupport();
  const reducedMotion = usePrefersReducedMotion();
  const [canvasReady, setCanvasReady] = useState(false);
  const [telemetry, setTelemetry] = useState<FlightTelemetry>(INITIAL_TELEMETRY);
  // 観測モードは「どの惑星で有効にしたか」で持つ。
  // こうすると別の惑星へ移った時点で自動的に無効になり、解除用の効果が要らない。
  const [observeTarget, setObserveTarget] = useState<PlanetId | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimer = useRef<number | null>(null);
  // 同じ惑星を何度も触ったときに返事を変えるためのカウンタ
  const touchCounts = useRef<Record<string, number>>({});
  const boundaryIndex = useRef(0);
  const idleIndex = useRef(0);
  // 住人ごとに、何番目のセリフまで聞いたか
  const [talkingTo, setTalkingTo] = useState<string | null>(null);
  const [lineIndex, setLineIndex] = useState(0);
  const talkProgress = useRef<Record<string, number>>({});
  const [greeted, setGreeted] = useState<string[]>([]);
  const [bookOpen, setBookOpen] = useState(false);

  const showToast = useCallback(
    (text: string, tone: ToastMessage["tone"]) => {
      setToast({ key: Date.now(), text, tone });
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setToast(null), 3200);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  // 星のかけらを拾ったとき。7つそろったらご褒美を開く
  const handleCollect = useCallback(
    (id: string) => {
      if (collected.includes(id)) return;
      collect(id);
      const next =
        collected.filter((entry) =>
          fragments.some((fragment) => fragment.id === entry),
        ).length + 1;
      spaceAudio.playPickup(next - 1);
      if (next >= FRAGMENT_TOTAL) {
        spaceAudio.playFanfare();
        showToast(t(ui.allFragmentsFound, locale), "event");
        openDiscovery("all-fragments");
      } else {
        showToast(
          `${t(ui.fragmentFound, locale)}  ${next} / ${FRAGMENT_TOTAL}`,
          "fragment",
        );
      }
    },
    [collected, collect, openDiscovery, showToast, locale],
  );

  const handleOpenDiscovery = useCallback(
    (id: string) => {
      // 一度触れたものは点滅を落ち着かせる
      if (!collected.includes(id)) collect(id);
      spaceAudio.playChime();
      openDiscovery(id);
    },
    [collected, collect, openDiscovery],
  );

  // 宇宙の端まで行ったとき。行くたびに言うことが変わる
  const handleBoundary = useCallback(() => {
    const message =
      boundaryMessages[boundaryIndex.current % boundaryMessages.length];
    boundaryIndex.current += 1;
    showToast(t(message, locale), "event");
  }, [showToast, locale]);

  const handleIdle = useCallback(() => {
    const message = idleMessages[idleIndex.current % idleMessages.length];
    idleIndex.current += 1;
    showToast(t(message, locale), "event");
  }, [showToast, locale]);

  // 住人に話しかける。もう一度話しかけると、次のセリフになる
  const handleTalk = useCallback((id: string) => {
    const next = talkProgress.current[id] ?? 0;
    talkProgress.current[id] = next + 1;
    setTalkingTo(id);
    setLineIndex(next);
    setGreeted((current) =>
      current.includes(id) ? current : [...current, id],
    );
    spaceAudio.playChime();
  }, []);

  const handleNextLine = useCallback(() => {
    if (!talkingTo) return;
    const next = (talkProgress.current[talkingTo] ?? 0) + 1;
    talkProgress.current[talkingTo] = next;
    setLineIndex(next - 1);
    spaceAudio.playTouch(next);
  }, [talkingTo]);

  /*
   * 小さな星に触れたとき。
   * 初めてなら名前が分かって図鑑に登録され、2回目以降は模様に応じた一言。
   */
  const handleTouchMinor = useCallback(
    (body: DecorBody) => {
      const first = !collected.includes(body.id);
      spaceAudio.playTouch(body.index);
      if (first) {
        collect(body.id);
        const found =
          collected.filter((id) =>
            decorBodies.some((entry) => entry.id === id),
          ).length + 1;
        showToast(
          `${t(minorPlanetName(body.index), locale)}${t(minorPlanetCopy.found, locale)}  ${found} / ${decorBodies.length}`,
          "fragment",
        );
      } else {
        const count = (touchCounts.current[body.id] ?? 0) + 1;
        touchCounts.current[body.id] = count;
        showToast(t(minorPlanetLine(body.style, count), locale), "fragment");
      }
    },
    [collected, collect, showToast, locale],
  );

  // 宇宙現象に触れたとき。説明はダイアログで開く
  const handleOpenPhenomenon = useCallback(
    (id: PhenomenonId) => {
      if (!collected.includes(id)) collect(id);
      spaceAudio.playChime();
      openDiscovery(id);
    },
    [collected, collect, openDiscovery],
  );

  // アトラクションに乗る / 終点で放り出される
  const handleBoard = useCallback(
    (id: RideId) => {
      const ride = ridesById[id];
      spaceAudio.playChime();
      showToast(
        `${t(ride.name, locale)}${t(rideCopy.boarded, locale)}`,
        "event",
      );
      board(id);
    },
    [board, showToast, locale],
  );

  const handleRideEnd = useCallback(() => {
    spaceAudio.playFanfare();
    showToast(t(rideCopy.finished, locale), "event");
    getOff();
  }, [getOff, showToast, locale]);

  const handleWormhole = useCallback(() => {
    spaceAudio.playFanfare();
    showToast(t(phenomena["wormhole-a"].label, locale), "event");
  }, [showToast, locale]);

  const handleWarp = useCallback(() => {
    spaceAudio.playFanfare();
    showToast(t(ui.warped, locale), "event");
  }, [showToast, locale]);

  const handleMeteorShower = useCallback(() => {
    spaceAudio.playChime();
    showToast(t(ui.meteorShower, locale), "event");
  }, [showToast, locale]);

  // 滞在中の惑星に触れると、惑星ごとに違う反応が返る。
  // しつこく触っていると、だんだん返事が変わっていく。
  const handlePlanetTouch = useCallback(
    (id: PlanetId) => {
      const planet = planetsById[id];
      const count = (touchCounts.current[id] ?? 0) + 1;
      touchCounts.current[id] = count;
      spaceAudio.playTouch(planet.order - 1);

      const teasing = count > 1 ? touchResponse(count) : null;
      showToast(t(teasing ?? planet.touch, locale), "fragment");
    },
    [showToast, locale],
  );

  const flying = view === "flight";
  const panelPlanet = flying ? docked : activePlanet;
  const observing =
    observeTarget !== null && observeTarget === panelPlanet;

  useFlightInput(flying && docked === null, SPACE_CANVAS_ID);

  // 3Dはオープニングを描画したあとに読み込む（要件 §11.1）
  useEffect(() => {
    if (webgl !== "supported") return;
    const handle = window.setTimeout(() => setCanvasReady(true), 220);
    return () => window.clearTimeout(handle);
  }, [webgl]);

  // 要件 §11.2 / テスト5: キーボードだけで全惑星に到達できる
  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
        return;
      }
      if (event.key === "Escape") {
        if (flying && docked) undock();
        else if (view === "planet" || flying) goToMap();
        else if (view === "map") goToIntro();
        return;
      }
      // 操縦中の矢印キーは機体の操作なので、惑星切り替えには使わない
      if (view === "intro" || flying) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        selectPlanet(
          activePlanet ? getNextPlanetId(activePlanet) : planetOrder[0],
        );
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        selectPlanet(
          activePlanet
            ? previousPlanetId(activePlanet)
            : planetOrder[planetOrder.length - 1],
        );
      }
      if (event.key === " " && isTraveling) {
        event.preventDefault();
        skip();
      }
    },
    [
      view,
      flying,
      docked,
      activePlanet,
      isTraveling,
      selectPlanet,
      goToMap,
      goToIntro,
      undock,
      skip,
    ],
  );

  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onKeyDown]);

  return (
    <>
      {webgl === "supported" && canvasReady ? (
        <SpaceCanvas
          observe={observing}
          onTelemetry={setTelemetry}
          onCollect={handleCollect}
          onOpenDiscovery={handleOpenDiscovery}
          onMeteorShower={handleMeteorShower}
          onPlanetTouch={handlePlanetTouch}
          onBoundary={handleBoundary}
          onIdle={handleIdle}
          onTalk={handleTalk}
          greeted={greeted}
          onWarp={handleWarp}
          onTouchMinor={handleTouchMinor}
          onOpenPhenomenon={handleOpenPhenomenon}
          onWormhole={handleWormhole}
          onBoard={handleBoard}
          onRideEnd={handleRideEnd}
        />
      ) : (
        // 3Dが無い間も宇宙らしい背景を保つ（CSSのみ）
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_35%,#0b1526_0%,#02040A_62%)]"
        />
      )}

      {/* prefers-reduced-motion ではワープの代わりにクロスフェードだけを行う */}
      {reducedMotion && travelToken > 0 ? (
        <div
          key={travelToken}
          aria-hidden="true"
          className="animate-crossfade pointer-events-none fixed inset-0 z-30 bg-space"
          style={
            {
              "--crossfade-duration": `${REDUCED_TRANSITION_MS}ms`,
            } as React.CSSProperties
          }
        />
      ) : null}

      <IntroOverlay visible={view === "intro"} />
      <StarMap visible={view === "map"} />
      <FlightHUD visible={flying && docked === null} telemetry={telemetry} />
      <PlanetPanel
        planetId={panelPlanet}
        visible={panelPlanet !== null}
        observing={observing}
        inFlight={flying}
        onToggleObserve={() =>
          setObserveTarget(observing ? null : panelPlanet)
        }
      />
      <NavigationHUD
        onOpenBook={() => {
          // 会話の上に重ねない。開くときは話を切り上げる
          setTalkingTo(null);
          setBookOpen(true);
        }}
        metCount={greeted.length}
      />
      <VillagerBook
        open={bookOpen}
        greeted={greeted}
        onClose={() => setBookOpen(false)}
      />
      <CollectionHUD visible={view !== "intro" && !panelPlanet} />
      <EventToast message={toast} />
      <VillagerDialog
        villagerId={talkingTo}
        lineIndex={lineIndex}
        locale={locale}
        onNext={handleNextLine}
        onClose={() => setTalkingTo(null)}
      />
      <DiscoveryDialog />
      <ShipShop />
      {webgl === "unsupported" ? <WebGLFallback /> : null}
    </>
  );
}

export function ExperienceRoot({ initialLocale }: { initialLocale?: Locale }) {
  return (
    <JourneyProvider initialLocale={initialLocale}>
      <HoverProvider>
        <ExperienceShell />
      </HoverProvider>
    </JourneyProvider>
  );
}
