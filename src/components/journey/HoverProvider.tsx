"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { PlanetId } from "@/types/content";

type HoverContextValue = {
  hovered: PlanetId | null;
  setHovered: (id: PlanetId | null) => void;
};

const HoverContext = createContext<HoverContextValue>({
  hovered: null,
  setHovered: () => {},
});

/**
 * 星系マップのカードと3D惑星のハイライトを同期させるためだけの小さな状態。
 * 旅の状態（JourneyProvider）とは分離し、ホバーで全体が再描画されないようにする。
 */
export function HoverProvider({ children }: { children: React.ReactNode }) {
  const [hovered, setHovered] = useState<PlanetId | null>(null);
  const value = useMemo(() => ({ hovered, setHovered }), [hovered]);
  return (
    <HoverContext.Provider value={value}>{children}</HoverContext.Provider>
  );
}

export function useHover() {
  return useContext(HoverContext);
}
