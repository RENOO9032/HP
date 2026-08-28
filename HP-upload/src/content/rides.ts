import type { LocalizedText } from "@/types/content";
import type { Vec3 } from "@/lib/scene";

/**
 * アトラクション。
 *
 * 入口に入ると機体の操作が一時的に取り上げられ、コースの上を運ばれる。
 * 終点で放り出され、そのままの勢いで飛んでいく。
 *
 * ▼ ルール
 * ここも意味を持たせない。乗っても何も手に入らないし、何も説明されない。
 * 乗って、出て、「今の何だったんだ」と思うだけでよい。
 */

export type RideId = "slide" | "wheel" | "catapult" | "teacup" | "tour";

export type Ride = {
  id: RideId;
  name: LocalizedText;
  description: LocalizedText;
  color: string;
  /** コースの通過点。ここから滑らかな曲線を作る */
  path: Vec3[];
  /** 入口に入ったと判定する距離 */
  entryRadius: number;
  /** 端から端まで何秒かけるか */
  duration: number;
  /** 終点で放り出されるときの速さ */
  exitSpeed: number;
  /** コースを閉じる（観覧車のように一周する） */
  closed?: boolean;
};

export const rides: Ride[] = [
  {
    id: "slide",
    name: { ja: "ウォータースライダー", en: "Water Slide" },
    description: {
      ja: "長い管の中を運ばれる。水は無重力なので落ちず、管の中をずっと漂っている。つまり滑ってはいない。ただ流されているだけだが、みんな楽しそうなのでそのままにしてある。",
      en: "You get carried down a long tube. The water does not fall, being weightless, so it simply hangs there. Nobody is sliding. Everyone is being drifted. It stays open because people enjoy it.",
    },
    color: "#38BDF8",
    entryRadius: 7,
    duration: 11,
    exitSpeed: 26,
    path: [
      [64, 30, 62],
      [52, 22, 46],
      [36, 26, 34],
      [22, 14, 26],
      [14, 22, 10],
      [22, 12, -4],
      [38, 16, -12],
      [52, 6, -6],
    ],
  },
  {
    id: "wheel",
    name: { ja: "観覧車", en: "The Wheel" },
    description: {
      ja: "ゆっくり一周する。無重力なのでどこが頂上なのか決まっておらず、乗っている全員が「自分がいちばん高い」と思っている。誰も間違っていない。",
      en: "One slow revolution. With no up, there is no top, so every passenger believes they are at the highest point. Nobody is wrong.",
    },
    color: "#F9A8D4",
    entryRadius: 8,
    duration: 26,
    exitSpeed: 14,
    closed: true,
    path: [
      [-46, 34, 44],
      [-30, 44, 44],
      [-16, 34, 44],
      [-16, 14, 44],
      [-30, 4, 44],
      [-46, 14, 44],
    ],
  },
  {
    id: "catapult",
    name: { ja: "カタパルト", en: "The Catapult" },
    description: {
      ja: "リングを順に抜けて、そのまま放り出される。行きは速い。帰りは自分で戻ってきてください、と書いてある。",
      en: "You are pulled through a line of rings and released. Going is fast. A sign notes that coming back is your own problem.",
    },
    color: "#FBBF24",
    entryRadius: 6,
    duration: 3.4,
    exitSpeed: 78,
    path: [
      [-10, -30, 54],
      [-6, -26, 34],
      [0, -20, 10],
      [6, -14, -18],
      [12, -8, -50],
    ],
  },
  {
    id: "teacup",
    name: { ja: "コーヒーカップ", en: "The Teacups" },
    description: {
      ja: "回る。無重力で摩擦もないので、一度回りはじめたカップは止まらない。係員は止め方を知らないまま「そのうち止まります」と言い続けているが、開園から一度も止まっていない。",
      en: "It spins. With no gravity and no friction, a cup that starts turning does not stop. Staff keep saying it will settle down eventually. Nothing has settled down since opening day.",
    },
    color: "#C4B5FD",
    entryRadius: 7,
    duration: 18,
    exitSpeed: 12,
    path: [
      [112.0, -52.0, 6.0],
      [104.5, -51.6, 20.9],
      [88.7, -51.3, 24.7],
      [76.0, -51.0, 15.3],
      [75.1, -50.6, -0.2],
      [86.0, -50.2, -10.4],
      [100.5, -49.9, -8.7],
      [108.2, -49.5, 3.1],
      [104.3, -49.2, 16.3],
      [92.0, -48.9, 21.5],
      [80.5, -48.5, 15.6],
      [77.7, -48.1, 3.5],
      [85.0, -47.8, -6.1],
      [96.6, -47.5, -6.7],
      [104.2, -47.1, 1.6],
      [102.8, -46.8, 12.3],
      [94.1, -46.4, 17.8],
      [84.6, -46.0, 14.8],
      [81.0, -45.7, 6.0],
    ],
  },
  {
    id: "tour",
    name: { ja: "遊覧船 まわるくん", en: "The Sightseeing Boat" },
    description: {
      ja: "街をゆっくり一周する。案内の音声が三周ぶん録音されているのに一周で終わるので、毎回とちゅうで切れる。三周ぶんを最後まで聞いた人はまだいない。",
      en: "One slow lap around town. The recorded commentary was made for three laps, so it is cut off every single time. Nobody has heard the end of it.",
    },
    color: "#6EE7B7",
    entryRadius: 9,
    duration: 40,
    exitSpeed: 10,
    closed: true,
    path: [
      [132.0, 10.0, -40.0],
      [122.0, 34.0, 10.5],
      [93.3, 44.0, 53.3],
      [50.5, 34.0, 82.0],
      [0.0, 10.0, 92.0],
      [-50.5, -14.0, 82.0],
      [-93.3, -24.0, 53.3],
      [-122.0, -14.0, 10.5],
      [-132.0, 10.0, -40.0],
      [-122.0, 34.0, -90.5],
      [-93.3, 44.0, -133.3],
      [-50.5, 34.0, -162.0],
      [-0.0, 10.0, -172.0],
      [50.5, -14.0, -162.0],
      [93.3, -24.0, -133.3],
      [122.0, -14.0, -90.5],
    ],
  },
];

export const ridesById: Record<RideId, Ride> = rides.reduce(
  (acc, ride) => {
    acc[ride.id] = ride;
    return acc;
  },
  {} as Record<RideId, Ride>,
);

export const rideCopy = {
  riding: { ja: "乗車中", en: "On the ride" },
  getOff: { ja: "降りる", en: "Get off" },
  boarded: { ja: "に乗りました", en: " — boarding" },
  finished: { ja: "放り出されました", en: "Released" },
} satisfies Record<string, LocalizedText>;
