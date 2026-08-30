import type { LocalizedText } from "@/types/content";

/** UIラベル。本文と同じく src/content に集約し、コードから分離する。 */
export const ui = {
  quickProfile: { ja: "プロフィールを読む", en: "Quick Profile" },
  quickProfileSub: {
    ja: "3Dなしで全情報",
    en: "Everything, without 3D",
  },
  freeFlight: { ja: "宇宙船で飛ぶ", en: "Fly the Ship" },
  freeFlightSub: {
    ja: "自分で操縦して惑星へ",
    en: "Pilot it yourself",
  },
  guidedJourney: { ja: "自動で巡る", en: "Guided Journey" },
  guidedJourneySub: {
    ja: "選ぶだけで自動航行",
    en: "Choose and it flies for you",
  },
  takeControls: { ja: "ここから操縦", en: "Take the controls" },
  tookControls: {
    ja: "操縦を引き継ぎました。ここから自由に飛べます",
    en: "You have the controls. Fly wherever you like",
  },
  exitFlight: { ja: "操縦をやめる", en: "Exit flight" },
  resumeFlight: { ja: "操縦に戻る", en: "Resume flight" },
  dock: { ja: "接舷する", en: "Dock" },
  thrust: { ja: "推進", en: "Thrust" },
  boost: { ja: "ブースト", en: "Boost" },
  steer: { ja: "操縦スティック", en: "Steering stick" },
  speedUnit: { ja: "u/s", en: "u/s" },
  distanceUnit: { ja: "u", en: "u" },
  flightHelp: {
    ja: "W 前進 / S 減速 / 矢印キー・ドラッグで方向 / Shift ブースト / E 接舷",
    en: "W thrust · S brake · arrows or drag to steer · Shift boost · E dock",
  },
  flightHelpTouch: {
    ja: "左のスティックで方向、右のボタンで推進。惑星に近づくと接舷できます。",
    en: "Steer with the left stick, thrust with the right button. Get close to a planet to dock.",
  },
  talkMore: { ja: "もっと話す", en: "Say more" },
  villagerBook: { ja: "住民図鑑", en: "Residents" },
  someoneOverThere: { ja: "まだ会っていない人", en: "Someone you haven't met" },
  allMet: {
    ja: "全員に会いました",
    en: "You have met everyone",
  },
  villagerBookLead: {
    ja: "会ったことのある人だけが載ります。街のどこかに、まだ何人か住んでいます。",
    en: "Only the ones you have met. There are a few more living out there somewhere.",
  },
  villagerUnknown: {
    ja: "まだ会っていません。",
    en: "Not met yet.",
  },
  villagerHint: {
    ja: "住人が何人か暮らしています。近づくと名前が出ます",
    en: "A few residents live out here. Names appear as you get close",
  },
  touchHint: {
    ja: "惑星に触れてみてください。何か返ってきます",
    en: "Try touching the planet — it answers back",
  },
  fragments: { ja: "集めた星のかけら", en: "Star fragments collected" },
  fragmentFound: { ja: "星のかけらを拾った", en: "Star fragment collected" },
  allFragmentsFound: {
    ja: "7つそろった",
    en: "All seven collected",
  },
  meteorShower: { ja: "流星群", en: "Meteor shower" },
  warped: {
    ja: "ブラックホールに飲まれて、どこかへ出ました",
    en: "Swallowed, and spat out somewhere else",
  },
  hintExplore: {
    ja: "宇宙のどこかに、光るものが7つ隠れています",
    en: "Seven glimmers are hidden out there",
  },
  starMap: { ja: "星系マップ", en: "Star Map" },
  attractions: { ja: "アトラクション", en: "Attractions" },
  attractionsLead: {
    ja: "乗ると操縦を取り上げられ、終点で放り出されます。乗っても何も手に入りません。",
    en: "Boarding takes the controls away and the far end throws you out. You get nothing for it.",
  },
  nextPlanet: { ja: "次の惑星へ", en: "Next Planet" },
  skip: { ja: "スキップ", en: "Skip" },
  visited: { ja: "訪問済み", en: "Visited" },
  starMapLead: {
    ja: "惑星を選ぶと、その場所まで自動で航行します。順番どおりに巡ると一つの物語になりますが、どこから行っても大丈夫です。",
    en: "Choose a planet and the ship flies there for you. In order they form a single story — but any order works.",
  },
  soundOn: { ja: "サウンド オン", en: "Sound on" },
  soundOff: { ja: "サウンド オフ", en: "Sound off" },
  language: { ja: "言語", en: "Language" },
  close: { ja: "閉じる", en: "Close" },
  contact: { ja: "連絡する", en: "Contact" },
  startConversation: { ja: "話してみる", en: "Start a Conversation" },
  discussResearch: { ja: "研究について話す", en: "Discuss Research" },
  exploreVenture: { ja: "事業について話す", en: "Explore a Venture" },
  conceptualVisualization: {
    ja: "概念図（実測データではありません）",
    en: "Conceptual visualization — not measured data",
  },
  observe: { ja: "Observe（観測する）", en: "Observe" },
  observeStop: { ja: "観測を止める", en: "Stop observing" },
  observeHint: {
    ja: "T1が短くなる様子を概念的に示します。",
    en: "A conceptual illustration of T1 shortening.",
  },
  webglTitle: {
    ja: "この環境では3D表示を利用できません",
    en: "3D is not available in this environment",
  },
  webglBody: {
    ja: "お使いのブラウザまたは端末がWebGLに対応していないため、宇宙旅行の演出を表示できません。すべての内容は通常のプロフィールページで読むことができます。",
    en: "Your browser or device does not support WebGL, so the space journey cannot be rendered. All of the content is available on the standard profile page.",
  },
  goToProfile: { ja: "プロフィールへ移動", en: "Go to profile" },
  backToJourney: { ja: "宇宙旅行に戻る", en: "Back to the journey" },
  planetLabel: { ja: "惑星", en: "Planet" },
  progress: { ja: "訪問状況", en: "Progress" },
  profilePageLead: {
    ja: "3Dを使わない完全なプロフィールです。宇宙旅行版の内容に加えて、来歴・物理・創薬テック・関心ごとを詳しく書いています。",
    en: "The complete profile, without 3D. It carries everything from the space journey, plus fuller sections on background, physics, drug discovery tech, and interests.",
  },
  contents: { ja: "目次", en: "Contents" },
  timeline: { ja: "Timeline", en: "Timeline" },
  contactLead: {
    ja: "研究、共同実験、技術顧問、製薬企業とのPoC、起業や資金調達。どの入口からでも歓迎です。",
    en: "Research, joint experiments, technical advisory, PoCs with pharmaceutical companies, founding and fundraising — any door works.",
  },
  emailLabel: { ja: "メール", en: "Email" },
  contactHeading: { ja: "連絡先", en: "Contact" },
  sns: { ja: "SNS", en: "Social" },
  snsLead: {
    ja: "場所によって書いていることが違います。用件に近いところから声をかけてください。",
    en: "Each account carries something different. Start from whichever is closest to your reason for writing.",
  },
  snsPreparing: { ja: "準備中", en: "Coming soon" },
  snsPreparingNote: {
    ja: "公開しているアカウントだけをリンクにしています。準備中のものは、URLが決まり次第ここに出します。",
    en: "Only accounts that are live are linked here. The ones marked as coming soon will appear once their URLs are settled.",
  },
} satisfies Record<string, LocalizedText>;

export type UiKey = keyof typeof ui;
