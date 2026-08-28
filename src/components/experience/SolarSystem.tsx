"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { planetOrder, planetsById } from "@/content/planets";
import { planetScene } from "@/lib/scene";
import type { Locale, PlanetId } from "@/types/content";
import { Planet } from "./planets/Planet";

/** 訪問済みの惑星をつなぐ航路（要件 FR-06） */
function RouteLines({ visited }: { visited: PlanetId[] }) {
  const geometry = useMemo(() => {
    if (visited.length < 2) return null;
    const points: number[] = [];
    for (let i = 0; i < visited.length - 1; i += 1) {
      const from = planetScene[visited[i]].position;
      const to = planetScene[visited[i + 1]].position;
      points.push(...from, ...to);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(points), 3),
    );
    return geo;
  }, [visited]);

  const material = useMemo(
    () =>
      new THREE.LineDashedMaterial({
        color: new THREE.Color("#22D3EE"),
        transparent: true,
        opacity: 0.28,
        dashSize: 2.4,
        gapSize: 3.2,
      }),
    [],
  );

  if (!geometry) return null;

  return (
    <lineSegments
      geometry={geometry}
      material={material}
      raycast={() => null}
      onUpdate={(self) => self.computeLineDistances()}
    />
  );
}

export function SolarSystem({
  activePlanet,
  hoveredPlanet,
  visited,
  segments,
  reducedMotion,
  observe,
  showRoutes,
  showLabels,
  locale,
  onSelect,
  onTouch,
  onHover,
}: {
  activePlanet: PlanetId | null;
  hoveredPlanet: PlanetId | null;
  visited: PlanetId[];
  segments: number;
  reducedMotion: boolean;
  observe: boolean;
  /** 自由操縦中は航路の線を消して、視界を邪魔しないようにする */
  showRoutes: boolean;
  /** 惑星の脇に名前を出すか（マップと操縦中だけ） */
  showLabels: boolean;
  locale: Locale;
  onSelect: (id: PlanetId) => void;
  onTouch: (id: PlanetId) => void;
  onHover: (id: PlanetId | null) => void;
}) {
  return (
    <group>
      {showRoutes ? <RouteLines visited={visited} /> : null}
      {planetOrder.map((id) => (
        <Planet
          key={id}
          config={planetScene[id]}
          label={{
            order: planetsById[id].order,
            name: planetsById[id].name,
            theme: planetsById[id].theme[locale],
          }}
          showLabel={showLabels}
          active={activePlanet === id}
          highlighted={hoveredPlanet === id}
          visited={visited.includes(id)}
          segments={segments}
          reducedMotion={reducedMotion}
          observe={observe && id === "quantum"}
          onSelect={() => onSelect(id)}
          onTouch={() => onTouch(id)}
          onHover={(hovering) => onHover(hovering ? id : null)}
        />
      ))}
    </group>
  );
}
