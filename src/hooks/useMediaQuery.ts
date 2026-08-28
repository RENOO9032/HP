"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * matchMedia を外部ストアとして購読する。
 * useEffect + setState ではなく useSyncExternalStore を使うことで、
 * 初回描画時の二重レンダリングとハイドレーションのズレを避ける。
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window === "undefined" || !window.matchMedia) return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );

  const getSnapshot = useCallback(() => {
    if (typeof window === "undefined" || !window.matchMedia) return serverValue;
    return window.matchMedia(query).matches;
  }, [query, serverValue]);

  const getServerSnapshot = useCallback(() => serverValue, [serverValue]);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** 要件 FR-10 / §11.2: OSの「視差効果を減らす」設定に追従する */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/** 要件 §11.3: モバイルでは3D品質を自動的に下げる */
export function useIsSmallScreen(): boolean {
  return useMediaQuery("(max-width: 767px)");
}
