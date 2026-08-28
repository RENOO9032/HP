import type { LocalizedText } from "@/types/content";

/**
 * 街で勝手に起きていることの説明。
 *
 * 近づくと、博物館の解説札のように小さく出る。
 * クリックはできない。眺めて、少し笑って、通り過ぎるためのもの。
 *
 * ▼ ルール
 * ここも意味を持たせない。Rentaro の紹介にも、比喩にも使わない。
 * ただの生活。
 */

export type TownGagId =
  | "roomba"
  | "parking"
  | "helmets"
  | "laundry"
  | "hat"
  | "delivery"
  | "watering"
  | "bench"
  | "cup";

export const townGagCopy: Record<
  TownGagId,
  { name: LocalizedText; description: LocalizedText }
> = {
  roomba: {
    name: { ja: "掃除ロボット", en: "Cleaning robot" },
    description: {
      ja: "掃除中に無重力空間へ飛び出し、そのまま街を周回している。本体はまだ稼働中で、何も吸っていない。",
      en: "Left the floor mid-clean, went out into zero gravity, and now orbits the town. Still running. Collecting nothing.",
    },
  },
  parking: {
    name: { ja: "駐車中の小型船", en: "A ship parking" },
    description: {
      ja: "枠に入れようとして、前に出ては下がるのを繰り返している。枠のほうが少し大きい。",
      en: "Pulling forward and reversing, over and over, into a bay that is comfortably large enough.",
    },
  },
  helmets: {
    name: { ja: "自動販売機", en: "Vending machine" },
    description: {
      ja: "飲み物を選んでも、必ずヘルメットが出てくる。返品口は用意されていない。",
      en: "Whatever drink you select, a helmet comes out. No returns slot was fitted.",
    },
  },
  laundry: {
    name: { ja: "洗濯物", en: "Laundry" },
    description: {
      ja: "誰かが惑星の環を物干し竿に使っている。よく乾きそうだが、取りに行く方法は考えていない。",
      en: "Somebody is using a planetary ring as a washing line. Excellent drying. No plan for retrieval.",
    },
  },
  hat: {
    name: { ja: "帽子", en: "A hat" },
    description: {
      ja: "住民が落とした帽子。そのまま小さな衛星になり、いまも軌道を保っている。",
      en: "Dropped by a resident, and now a small satellite. Orbit remains stable.",
    },
  },
  delivery: {
    name: { ja: "宅配ロボット", en: "Delivery robot" },
    description: {
      ja: "配達先の家のまわりを回り続けている。玄関はあるが、そこで止まる設定になっていない。",
      en: "Circling the delivery address indefinitely. There is a front door. Stopping at it was never configured.",
    },
  },
  watering: {
    name: { ja: "水やり", en: "Watering" },
    description: {
      ja: "植物に水をやっているが、水滴だけが浮いて横へ逃げていく。植物には一滴も届いていない。",
      en: "The plant is being watered. The water drifts sideways instead. None of it has reached the plant.",
    },
  },
  bench: {
    name: { ja: "ベンチ", en: "The bench" },
    description: {
      ja: "座ろうとするたび、低重力で飛び越えてしまう。何度も戻ってきては、また飛び越えている。",
      en: "Every attempt to sit ends in a low-gravity overshoot. They keep coming back and overshooting again.",
    },
  },
  cup: {
    name: { ja: "浮いているコップ", en: "A floating cup" },
    description: {
      ja: "手を伸ばして追いかけているが、いつも同じだけ遅れている。距離は縮まっていない。",
      en: "Being chased with an outstretched hand, at a permanently constant deficit. The gap has not closed.",
    },
  },
};
