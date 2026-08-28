"use client";

import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { BlendFunction, KernelSize } from "postprocessing";

/**
 * 後処理。惑星の縁・推進光・星の芯が「光っている」ように見えるかどうかで
 * 宇宙の画づくりは決まるので、Bloom を中心に最小限だけ入れている。
 *
 * 端末が非力な場合（小さい画面 / reduced motion）は呼び出し側で丸ごと外し、
 * 要件 §11.1 の目標FPSを優先する。
 */
export function Effects({ quality }: { quality: "high" | "medium" }) {
  return (
    <EffectComposer
      // 深度バッファは使わないエフェクトのみなので無効化して負荷を下げる
      enableNormalPass={false}
      multisampling={quality === "high" ? 4 : 0}
    >
      <Bloom
        // 閾値を高めに取り、背景の暗部までにじませない。
        // 光るのは推進光・惑星の縁・明るい星だけ。
        intensity={quality === "high" ? 0.85 : 0.6}
        luminanceThreshold={0.58}
        luminanceSmoothing={0.22}
        kernelSize={quality === "high" ? KernelSize.LARGE : KernelSize.MEDIUM}
        mipmapBlur
      />
      <Vignette
        offset={0.28}
        darkness={0.42}
        blendFunction={BlendFunction.NORMAL}
      />
    </EffectComposer>
  );
}
