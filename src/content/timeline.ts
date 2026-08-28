import type { TimelineEntry } from "@/types/content";

/**
 * Timeline。年月は要件定義書 §9「公開前に確認が必要な情報」に含まれるため、
 * 確定するまで period は null にしておく（UIは period が無い場合、年の代わりに順序番号を表示する）。
 * 年月が確定したら period に { ja, en } を入れるだけでよい。
 */
export const timeline: TimelineEntry[] = [
  {
    id: "saga",
    period: null,
    title: { ja: "佐賀県で生まれ育つ", en: "Born and raised in Saga" },
    detail: {
      ja: "人と人の距離が近い環境で育ち、医療を生活の一部として見る感覚を得る。",
      en: "Growing up in a close-knit community, where medicine is part of everyday life rather than a distant specialty.",
    },
  },
  {
    id: "football",
    period: null,
    title: {
      ja: "サガン鳥栖アカデミーでサッカーに取り組む",
      en: "Football in the Sagan Tosu academy",
    },
    detail: {
      ja: "毎日変化する身体と向き合い、見えている結果の手前に必ず見えていない過程があることを知る。",
      en: "Facing a body that changes daily, and learning that every visible result is preceded by an invisible process.",
    },
  },
  {
    id: "highschool",
    period: null,
    title: { ja: "佐賀北高校", en: "Saga Kita High School" },
    detail: {
      ja: "競技と学業を並行し、医学への進路を選ぶ。",
      en: "Balancing sport and study, and choosing a path toward medicine.",
    },
  },
  {
    id: "medical-school",
    period: null,
    title: {
      ja: "佐賀大学医学部医学科で医学を学ぶ",
      en: "Studying medicine at Saga University",
    },
    detail: {
      ja: "救急医療に関心を持ち、臨床上の問題を研究・技術・事業へ接続する視点を持つようになる。",
      en: "Developing an interest in emergency medicine, and a habit of connecting clinical problems to research, technology, and ventures.",
    },
  },
  {
    id: "fracture",
    period: null,
    title: {
      ja: "第5中足骨疲労骨折を経験する",
      en: "A fifth metatarsal stress fracture",
    },
    detail: {
      ja: "骨のリモデリングが収支として動き続けていること、その局所変化を捉える手段が乏しいことに気づく。",
      en: "Realizing that bone remodeling is a continuously moving balance — and that we lack tools to observe it locally.",
    },
  },
  {
    id: "quantum",
    period: null,
    title: {
      ja: "量子センシングという観測手段に出会う",
      en: "Encountering quantum sensing",
    },
    detail: {
      ja: "蛍光ナノダイヤモンドのNV中心とT1リラクソメトリを、細胞内動態の計測手段として検討し始める。",
      en: "Beginning to explore NV centers in fluorescent nanodiamonds and T1 relaxometry as a way to measure intracellular dynamics.",
    },
  },
  {
    id: "research-plan",
    period: null,
    title: {
      ja: "破骨細胞内ROS動態の計測を研究テーマとして構想",
      en: "Planning research on ROS dynamics in osteoclasts",
    },
    detail: {
      ja: "分化抑制薬と成熟機能阻害薬を、動態の時間波形から弁別する構想を立てる。現時点では研究計画である。",
      en: "Designing a plan to distinguish differentiation blockers from function blockers by their time courses. This remains a research plan.",
    },
  },
  {
    id: "venture",
    period: null,
    title: {
      ja: "創薬インフラ事業を構想",
      en: "Designing drug discovery infrastructure",
    },
    detail: {
      ja: "量子センシングを用いた薬効評価・CRO型サービスを初期テーマとして、前臨床評価の高速化を目指す。",
      en: "Starting from quantum-sensing-based efficacy evaluation as a CRO-style service, with the aim of accelerating preclinical evaluation.",
    },
  },
];
