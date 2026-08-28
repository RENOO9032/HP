"use client";

import { useSyncExternalStore } from "react";

export type WebGLSupport = "unknown" | "supported" | "unsupported";

let cached: WebGLSupport | null = null;

function detect(): WebGLSupport {
  if (cached) return cached;
  if (typeof window === "undefined") return "unknown";
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ??
      canvas.getContext("webgl") ??
      canvas.getContext("experimental-webgl");
    if (!gl) {
      cached = "unsupported";
      return cached;
    }
    // 検出用のコンテキストは即座に解放する（Safari のコンテキスト上限対策）
    const lose = (gl as WebGLRenderingContext).getExtension(
      "WEBGL_lose_context",
    );
    lose?.loseContext();
    cached = "supported";
    return cached;
  } catch {
    cached = "unsupported";
    return cached;
  }
}

const subscribe = () => () => {};
const getServerSnapshot = (): WebGLSupport => "unknown";

/** 要件 FR-11: WebGL非対応時は自動でQuick Profileへ案内する */
export function useWebGLSupport(): WebGLSupport {
  return useSyncExternalStore(subscribe, detect, getServerSnapshot);
}
