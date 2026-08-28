"use client";

import { useEffect } from "react";
import { flightInput, resetFlightInput } from "@/lib/flightInput";

const HELD = new Set<string>();

function applyKeys() {
  const has = (...keys: string[]) => keys.some((key) => HELD.has(key));

  flightInput.thrust = has("w", "W") ? 1 : 0;
  flightInput.brake = has("s", "S") ? 1 : 0;

  const left = has("a", "A", "ArrowLeft");
  const right = has("d", "D", "ArrowRight");
  // 画面上で左に曲がるのは、機首を +X ではなく -X 側へ振ったとき
  flightInput.yaw = (left ? 1 : 0) - (right ? 1 : 0);

  const up = has("ArrowUp");
  const down = has("ArrowDown");
  flightInput.pitch = (down ? 1 : 0) - (up ? 1 : 0);

  const rollLeft = has("q", "Q");
  const rollRight = has("e", "E");
  flightInput.roll = (rollLeft ? 1 : 0) - (rollRight ? 1 : 0);

  flightInput.boost = has("Shift", " ");
}

/**
 * 自由操縦の入力（キーボードとマウスドラッグ）。
 * 値は flightInput（モジュール共有）へ直接書き込み、Reactの再描画を起こさない。
 */
export function useFlightInput(active: boolean, canvasId: string) {
  useEffect(() => {
    if (!active) {
      HELD.clear();
      resetFlightInput();
      return;
    }

    const preventKeys = new Set([
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      " ",
    ]);

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
        return;
      }
      if (preventKeys.has(event.key)) event.preventDefault();
      HELD.add(event.key === "Shift" ? "Shift" : event.key);
      applyKeys();
    };

    const onKeyUp = (event: KeyboardEvent) => {
      HELD.delete(event.key === "Shift" ? "Shift" : event.key);
      // 大文字・小文字が入れ替わる（Shift併用）ケースの取りこぼしを防ぐ
      HELD.delete(event.key.toLowerCase());
      HELD.delete(event.key.toUpperCase());
      applyKeys();
    };

    const onBlur = () => {
      HELD.clear();
      resetFlightInput();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    // マウスドラッグで機首を振る
    const element = document.getElementById(canvasId);
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let decayTimer = 0;

    const stopDrag = () => {
      dragging = false;
      flightInput.yaw = 0;
      flightInput.pitch = 0;
      applyKeys();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      flightInput.yaw = Math.max(Math.min(-dx * 0.06, 1), -1);
      flightInput.pitch = Math.max(Math.min(dy * 0.06, 1), -1);
      // 動きが止まったら入力も戻す
      window.clearTimeout(decayTimer);
      decayTimer = window.setTimeout(() => {
        flightInput.yaw = 0;
        flightInput.pitch = 0;
        applyKeys();
      }, 90);
    };

    element?.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", stopDrag);
    window.addEventListener("pointercancel", stopDrag);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      element?.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", stopDrag);
      window.removeEventListener("pointercancel", stopDrag);
      window.clearTimeout(decayTimer);
      HELD.clear();
      resetFlightInput();
    };
  }, [active, canvasId]);
}
