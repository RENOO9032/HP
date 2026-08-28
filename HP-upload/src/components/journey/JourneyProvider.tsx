"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";
import { getNextPlanetId, isPlanetId, planetOrder } from "@/content/planets";
import {
  SHIP_STYLE_STORAGE_KEY,
  defaultShipStyle,
  type ShipStyle,
} from "@/content/shipShop";
import type { RideId } from "@/content/rides";
import { LOCALE_STORAGE_KEY, defaultLocale, isLocale } from "@/lib/i18n";
import type { Locale, PlanetId } from "@/types/content";

export type JourneyView = "intro" | "map" | "planet" | "flight";
export type TransitionKind = "travel" | "instant";

type JourneyState = {
  view: JourneyView;
  activePlanet: PlanetId | null;
  visited: PlanetId[];
  /** 自動航行中かどうか（UIの縮小・Skipボタン表示に使う） */
  isTraveling: boolean;
  /** カメラに「新しい目的地が決まった」ことを伝えるカウンタ */
  travelToken: number;
  /** Skip操作。カメラは即座に目的地の姿勢へ移る */
  skipToken: number;
  transition: TransitionKind;
  /** 自由操縦中に接舷している惑星（パネルを開いている惑星） */
  docked: PlanetId | null;
  /** 拾い集めた星のかけら */
  collected: string[];
  /** 直近に拾ったかけら（トーストの表示に使う） */
  lastCollected: string | null;
  /** 開いている発見物のID（null なら閉じている） */
  discovery: string | null;
  locale: Locale;
  soundEnabled: boolean;
  /** 宇宙船の見た目 */
  ship: ShipStyle;
  /** ドック（改造画面）を開いているか */
  shopOpen: boolean;
  /**
   * 操縦を始めるとき、いまの位置から続けるか。
   * false なら出発地点から始める（オープニングから入った場合）。
   */
  flightResume: boolean;
  /** いま乗っているアトラクション。null なら乗っていない */
  riding: RideId | null;
};

type JourneyAction =
  | { type: "launch" }
  | { type: "startFlight"; transition?: TransitionKind; resume?: boolean }
  | { type: "dock"; id: PlanetId }
  | { type: "undock" }
  | { type: "goToMap"; transition?: TransitionKind }
  | { type: "selectPlanet"; id: PlanetId; transition?: TransitionKind }
  | { type: "goToIntro"; transition?: TransitionKind }
  | { type: "arrive" }
  | { type: "skip" }
  | { type: "setLocale"; locale: Locale }
  | { type: "toggleSound" }
  | { type: "setShip"; ship: Partial<ShipStyle> }
  | { type: "setShop"; open: boolean }
  | { type: "collect"; id: string }
  | { type: "openDiscovery"; id: string }
  | { type: "closeDiscovery" }
  | { type: "board"; id: RideId }
  | { type: "getOff" };

const initialState: JourneyState = {
  view: "intro",
  activePlanet: null,
  visited: [],
  isTraveling: false,
  travelToken: 0,
  skipToken: 0,
  transition: "instant",
  docked: null,
  collected: [],
  lastCollected: null,
  discovery: null,
  locale: defaultLocale,
  soundEnabled: false,
  ship: defaultShipStyle,
  shopOpen: false,
  flightResume: false,
  riding: null,
};

function withTransition(
  state: JourneyState,
  transition: TransitionKind,
): Pick<JourneyState, "isTraveling" | "travelToken" | "transition"> {
  return {
    isTraveling: transition === "travel",
    travelToken: state.travelToken + 1,
    transition,
  };
}

function reducer(state: JourneyState, action: JourneyAction): JourneyState {
  switch (action.type) {
    case "launch":
      return {
        ...state,
        ...withTransition(state, "travel"),
        view: "map",
        activePlanet: null,
      };

    case "startFlight":
      if (state.view === "flight") return state;
      return {
        ...state,
        ...withTransition(state, action.transition ?? "instant"),
        // 操縦は FlightControls がカメラを持つので、自動航行は挟まない
        isTraveling: false,
        view: "flight",
        activePlanet: null,
        docked: null,
        flightResume: action.resume ?? false,
      };

    case "dock": {
      if (state.docked === action.id) return state;
      const visited = state.visited.includes(action.id)
        ? state.visited
        : [...state.visited, action.id];
      return { ...state, docked: action.id, visited };
    }

    case "undock":
      return state.docked === null ? state : { ...state, docked: null };

    case "goToIntro":
      if (state.view === "intro") return state;
      return {
        ...state,
        ...withTransition(state, action.transition ?? "travel"),
        view: "intro",
        activePlanet: null,
        docked: null,
      };

    case "goToMap":
      if (state.view === "map") return state;
      return {
        ...state,
        ...withTransition(state, action.transition ?? "travel"),
        view: "map",
        activePlanet: null,
        docked: null,
      };

    case "selectPlanet": {
      if (state.view === "planet" && state.activePlanet === action.id) {
        return state;
      }
      const visited = state.visited.includes(action.id)
        ? state.visited
        : [...state.visited, action.id];
      return {
        ...state,
        ...withTransition(state, action.transition ?? "travel"),
        view: "planet",
        activePlanet: action.id,
        docked: null,
        visited,
      };
    }

    case "arrive":
      return state.isTraveling ? { ...state, isTraveling: false } : state;

    case "skip":
      return state.isTraveling
        ? { ...state, isTraveling: false, skipToken: state.skipToken + 1 }
        : state;

    case "setLocale":
      return state.locale === action.locale
        ? state
        : { ...state, locale: action.locale };

    case "toggleSound":
      return { ...state, soundEnabled: !state.soundEnabled };

    case "setShip":
      return { ...state, ship: { ...state.ship, ...action.ship } };

    case "setShop":
      return state.shopOpen === action.open
        ? state
        : { ...state, shopOpen: action.open };

    case "collect":
      if (state.collected.includes(action.id)) return state;
      return {
        ...state,
        collected: [...state.collected, action.id],
        lastCollected: action.id,
      };

    case "openDiscovery":
      return state.discovery === action.id
        ? state
        : { ...state, discovery: action.id };

    case "closeDiscovery":
      return state.discovery === null ? state : { ...state, discovery: null };

    case "board":
      // 乗るときは操縦モードに入れておく（マップから直接乗れるように）
      return {
        ...state,
        riding: action.id,
        view: "flight",
        docked: null,
        flightResume: state.view !== "intro",
      };

    case "getOff":
      return state.riding === null ? state : { ...state, riding: null };

    default:
      return state;
  }
}

type JourneyContextValue = JourneyState & {
  launch: () => void;
  startFlight: (resume?: boolean) => void;
  dock: (id: PlanetId) => void;
  undock: () => void;
  goToMap: () => void;
  goToIntro: () => void;
  selectPlanet: (id: PlanetId) => void;
  selectNextPlanet: () => void;
  arrive: () => void;
  skip: () => void;
  setLocale: (locale: Locale) => void;
  toggleSound: () => void;
  setShip: (ship: Partial<ShipStyle>) => void;
  setShop: (open: boolean) => void;
  collect: (id: string) => void;
  openDiscovery: (id: string) => void;
  closeDiscovery: () => void;
  board: (id: RideId) => void;
  getOff: () => void;
};

const JourneyContext = createContext<JourneyContextValue | null>(null);

function hashForState(view: JourneyView, activePlanet: PlanetId | null) {
  if (view === "planet" && activePlanet) return `#${activePlanet}`;
  if (view === "map") return "#map";
  if (view === "flight") return "#flight";
  return "";
}

export function JourneyProvider({
  children,
  initialLocale,
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const [state, dispatch] = useReducer(reducer, {
    ...initialState,
    locale: initialLocale ?? defaultLocale,
  });
  const hydrated = useRef(false);

  // 初期表示: URLハッシュとlangパラメータから状態を復元する（FR-08 / FR-09）
  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;

    const params = new URLSearchParams(window.location.search);
    const langParam = params.get("lang");
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isLocale(langParam)) {
      dispatch({ type: "setLocale", locale: langParam });
    } else if (isLocale(stored)) {
      dispatch({ type: "setLocale", locale: stored });
    }

    // 前回の改造内容を復元する
    const savedShip = window.localStorage.getItem(SHIP_STYLE_STORAGE_KEY);
    if (savedShip) {
      try {
        const parsed = JSON.parse(savedShip) as Partial<ShipStyle>;
        dispatch({ type: "setShip", ship: parsed });
      } catch {
        // 壊れていたら既定の見た目のままにする
      }
    }

    const hash = window.location.hash.replace(/^#/, "");
    if (isPlanetId(hash)) {
      dispatch({ type: "selectPlanet", id: hash, transition: "instant" });
    } else if (hash === "map") {
      dispatch({ type: "goToMap", transition: "instant" });
    } else if (hash === "flight") {
      dispatch({ type: "startFlight", transition: "instant" });
    }
  }, []);

  // 状態 → URL。pushStateなのでpopstateループは起きない（FR-09）
  useEffect(() => {
    if (!hydrated.current) return;
    const desired = hashForState(state.view, state.activePlanet);
    const current = window.location.hash;
    if (current === desired) return;
    const url = `${window.location.pathname}${window.location.search}${desired}`;
    window.history.pushState(null, "", url);
  }, [state.view, state.activePlanet]);

  // ブラウザの戻る・進む
  useEffect(() => {
    const onPopState = () => {
      

    const hash = window.location.hash.replace(/^#/, "");
      if (isPlanetId(hash)) {
        dispatch({ type: "selectPlanet", id: hash, transition: "instant" });
      } else if (hash === "map") {
        dispatch({ type: "goToMap", transition: "instant" });
      } else if (hash === "flight") {
        dispatch({ type: "startFlight", transition: "instant" });
      } else {
        dispatch({ type: "goToIntro", transition: "instant" });
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // 宇宙船の見た目を保存する
  useEffect(() => {
    if (!hydrated.current) return;
    window.localStorage.setItem(
      SHIP_STYLE_STORAGE_KEY,
      JSON.stringify(state.ship),
    );
  }, [state.ship]);

  // 言語 → localStorage と ?lang=（履歴は汚さないreplaceState）
  useEffect(() => {
    if (!hydrated.current) return;
    window.localStorage.setItem(LOCALE_STORAGE_KEY, state.locale);
    const params = new URLSearchParams(window.location.search);
    if (state.locale === defaultLocale) {
      params.delete("lang");
    } else {
      params.set("lang", state.locale);
    }
    const query = params.toString();
    const url = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
    window.history.replaceState(null, "", url);
    document.documentElement.lang = state.locale;
  }, [state.locale]);

  const value = useMemo<JourneyContextValue>(
    () => ({
      ...state,
      launch: () => dispatch({ type: "launch" }),
      startFlight: (resume?: boolean) =>
        dispatch({ type: "startFlight", resume }),
      dock: (id: PlanetId) => dispatch({ type: "dock", id }),
      undock: () => dispatch({ type: "undock" }),
      goToMap: () => dispatch({ type: "goToMap" }),
      goToIntro: () => dispatch({ type: "goToIntro" }),
      selectPlanet: (id: PlanetId) => dispatch({ type: "selectPlanet", id }),
      selectNextPlanet: () =>
        dispatch({
          type: "selectPlanet",
          id: state.activePlanet
            ? getNextPlanetId(state.activePlanet)
            : planetOrder[0],
        }),
      arrive: () => dispatch({ type: "arrive" }),
      skip: () => dispatch({ type: "skip" }),
      setLocale: (locale: Locale) => dispatch({ type: "setLocale", locale }),
      toggleSound: () => dispatch({ type: "toggleSound" }),
      setShip: (ship: Partial<ShipStyle>) => dispatch({ type: "setShip", ship }),
      setShop: (open: boolean) => dispatch({ type: "setShop", open }),
      collect: (id: string) => dispatch({ type: "collect", id }),
      openDiscovery: (id: string) => dispatch({ type: "openDiscovery", id }),
      closeDiscovery: () => dispatch({ type: "closeDiscovery" }),
      board: (id: RideId) => dispatch({ type: "board", id }),
      getOff: () => dispatch({ type: "getOff" }),
    }),
    [state],
  );

  return (
    <JourneyContext.Provider value={value}>{children}</JourneyContext.Provider>
  );
}

export function useJourney(): JourneyContextValue {
  const ctx = useContext(JourneyContext);
  if (!ctx) {
    throw new Error("useJourney must be used inside a JourneyProvider");
  }
  return ctx;
}

/** UI用の便利フック: 現在のロケール */
export function useLocale(): Locale {
  return useJourney().locale;
}
