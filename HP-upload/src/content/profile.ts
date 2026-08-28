import type { LocalizedText, ProfileSection } from "@/types/content";

/**
 * サイト全体で使う人物情報。要件定義書 §4.2 に従い、
 * 未確定の所属・学位・肩書きは断定しない。
 */
export const profile = {
  /** ローマ字表記のみを使用する。日本語表記は本人確認後に追加する（README参照） */
  name: "RENTARO HAYASHI",
  tagline: "Medicine × Quantum Sensing × Entrepreneurship",
  coreMessage: {
    ja: "生命の見えない変化を捉え、創薬の未来を前に進める。",
    en: "Exploring the unseen frontier of life.",
  } satisfies LocalizedText,
  oneLine: {
    ja: "医学を学びながら、生命を観測する新しい技術と、創薬を加速する事業を構想しています。",
    en: "A medical student and founder exploring new ways to observe life and accelerate drug discovery.",
  } satisfies LocalizedText,
  /** オープニングで10秒以内に読める紹介文 */
  intro: {
    ja: "佐賀で生まれ、医学を学び、骨折という個人的な問いに出会い、量子センシングという観測手段にたどり着きました。いまは、創薬を前に進めるための基盤をつくろうとしています。",
    en: "Born in Saga, trained in medicine, given a question by a fracture, and pointed toward quantum sensing as a way to observe it. Now I am working to build infrastructure that moves drug discovery forward.",
  } satisfies LocalizedText,
  /** 検索エンジン・OGP向けの説明文 */
  metaDescription: {
    ja: "RENTARO HAYASHI — 医学、量子センシング、起業。佐賀大学医学部で医学を学びながら、破骨細胞内ROS動態のリアルタイム計測と、創薬を加速するインフラ事業を構想しています。",
    en: "RENTARO HAYASHI — medicine, quantum sensing, entrepreneurship. A medical student at Saga University planning real-time measurement of intracellular ROS dynamics and building infrastructure to accelerate drug discovery.",
  } satisfies LocalizedText,
} as const;

/**
 * /profile（3Dなしの完全プロフィール）で使う本文。
 * 要件定義書 §7.4 の掲載順に対応する。
 */
export const profileSections: ProfileSection[] = [
  {
    id: "about",
    heading: { ja: "About", en: "About" },
    paragraphs: [
      {
        ja: "佐賀県で生まれ育ち、サッカーに打ち込んだのち、佐賀大学医学部医学科で医学を学んでいます。地域、スポーツ、医療という3つの経験は、私にとって別々の経歴ではありません。いずれも「見えない変化を、手遅れになる前に捉えたい」という一つの関心につながっています。",
        en: "I grew up in Saga Prefecture, spent my early years in football, and now study medicine at Saga University, Faculty of Medicine. Community, sport, and medicine are not three separate chapters for me — they converge on one question: how do we catch an invisible change before it is too late?",
      },
      {
        ja: "現在の関心は、量子センシングによる細胞動態の計測と、それを創薬の評価基盤へ広げることにあります。研究を論文で終わらせず、多くの発見が患者に届くまでの時間を短くする仕組みをつくりたいと考えています。",
        en: "Today my work centers on measuring cellular dynamics with quantum sensing, and on extending that into an evaluation platform for drug discovery. I want research to go beyond publication and shorten the time it takes for discoveries to reach patients.",
      },
    ],
  },
  {
    id: "medicine",
    heading: { ja: "Medicine", en: "Medicine" },
    paragraphs: [
      {
        ja: "佐賀大学医学部医学科で医学を学んでいます。学ぶほどに強くなったのは、医療が「起きたことに対応する技術」としては非常に高度である一方、「これから起きることを捉える手段」はまだ限られている、という感覚でした。",
        en: "I study medicine at Saga University, Faculty of Medicine. The more I learn, the more I notice an asymmetry: medicine is extraordinarily good at responding to what has already happened, but our tools for observing what is about to happen remain limited.",
      },
      {
        ja: "特に救急医療に関心があります。限られた情報と時間の中で判断を下す場面では、「まだ検査値に出ていない変化」をどう扱うかが常に問題になります。臨床で出会うこうした問題を、臨床の中だけで閉じずに、計測手段や評価系という形へ接続したいと考えています。",
        en: "I am particularly drawn to emergency medicine, where decisions are made with limited information and limited time, and where the hardest question is always how to handle a change that has not yet appeared in the numbers. I want problems like these to lead outward — into measurement methods and evaluation systems — rather than stay inside the clinic.",
      },
    ],
  },
  {
    id: "research-question",
    heading: { ja: "Research Question", en: "Research Question" },
    paragraphs: [
      {
        ja: "第5中足骨の疲労骨折を経験しました。ある日突然折れたように感じましたが、実際にはその前から骨の内部で収支が崩れ続けていたはずです。壊れた瞬間ではなく、壊れていく過程こそが本体でした。",
        en: "I experienced a stress fracture of the fifth metatarsal. It felt sudden, but it was not — the internal balance had been tipping long before the break. The real event was the process, not the moment.",
      },
      {
        ja: "骨は静的な構造物ではなく、破骨細胞による骨吸収と骨芽細胞による骨形成の収支として、絶えずリモデリングされています。一方でDXAは平均的・構造的な情報を与えるにとどまり、既存の骨代謝マーカーは全身の平均を反映し、時間分解能も高くありません。「どこで、いま、どちら向きに動いているか」を見る手段が足りていない、というのが出発点の問いです。",
        en: "Bone is not static: it is continuously remodeled as a balance between osteoclastic resorption and osteoblastic formation. DXA offers averaged, structural information; established turnover markers reflect a whole-body average with limited time resolution. My starting question is the gap this leaves — where, right now, and in which direction is the balance moving?",
      },
    ],
  },
  {
    id: "quantum-sensing",
    heading: { ja: "Quantum Sensing Project", en: "Quantum Sensing Project" },
    paragraphs: [
      {
        ja: "着目しているのは、蛍光ナノダイヤモンド（FND）中の窒素-空孔（NV）中心です。NV中心の電子スピンは周囲の磁気的環境に敏感で、緩和時間T1は近傍の常磁性種の量に応じて短くなります。この性質を用いるのがT1リラクソメトリです。",
        en: "The focus is the nitrogen-vacancy (NV) center inside fluorescent nanodiamonds. Its electron spin is sensitive to the local magnetic environment, and its relaxation time T1 shortens in the presence of nearby paramagnetic species. T1 relaxometry turns that into a measurement.",
      },
      {
        ja: "生物学的な対象は、破骨細胞内の活性酸素種（ROS）動態です。RANKL刺激による破骨細胞分化では、TRAF6–Rac1–NOXを介したROS産生がシグナルとして働き、NFATc1の発現を経て分化が進むことが知られています。従来の蛍光プローブは退色や積算の問題を抱えますが、NV中心は光安定性が高く、同一細胞を追跡しながらナノスケール近傍の環境を読み出せる可能性があります。",
        en: "The biological target is reactive oxygen species (ROS) dynamics inside osteoclasts. In RANKL-induced differentiation, ROS generated through the TRAF6–Rac1–NOX axis acts as a signal that feeds into NFATc1 expression. Conventional fluorescent probes suffer from photobleaching and integration artifacts; NV centers are photostable and may allow the same cell to be followed while reading out its nanoscale environment.",
      },
      {
        ja: "その先に置いているのが、薬効機序の弁別です。分化そのものを抑える薬と、成熟した細胞の機能を止める薬は、最終的な骨吸収量だけを見ると似て見えますが、ROS動態の時間波形は異なるはずです。なお現時点でこれは研究計画・研究関心であり、取得済みデータの報告ではありません。",
        en: "Beyond measurement lies the goal of separating mechanisms of action: drugs that block differentiation and drugs that block the function of mature cells can look alike by final resorption, yet their ROS time courses should differ. To be clear, this is a research plan and interest at present — not a report of acquired data.",
      },
    ],
  },
  {
    id: "venture-vision",
    heading: { ja: "Venture Vision", en: "Venture Vision" },
    paragraphs: [
      {
        ja: "優れた計測手段が生まれても、それが特定の研究室の中だけで使われるなら、患者に届くまでの時間はほとんど変わりません。初期テーマとして考えているのは、量子センシングを用いた薬効評価を、サービスとして提供するCRO型の事業です。",
        en: "Even an excellent measurement method changes little for patients if it stays inside one laboratory. The initial theme I am working on is a CRO-style business that offers quantum-sensing-based efficacy evaluation as a service.",
      },
      {
        ja: "その先には、より広い創薬インフラを置いています。AIによる候補探索、細胞評価、薬効評価、治験支援までを、分断されたステップではなく一つの流れとしてつなぐこと。前臨床の質が上がれば、後段の失敗コストは下がります。そのため、製薬企業との共同研究や有償PoCに強い関心があります。",
        en: "Further out sits broader drug discovery infrastructure: linking AI-driven candidate search, cell-based assessment, efficacy evaluation, and clinical trial support into one continuous flow rather than disconnected steps. Better preclinical quality lowers the cost of late-stage failure — which is why I am actively interested in joint research and paid PoCs with pharmaceutical companies.",
      },
    ],
  },
];

/** Contact セクションで提示する協力の形 */
export const collaborationAreas: LocalizedText[] = [
  { ja: "研究に関する議論", en: "Research discussion" },
  { ja: "共同実験", en: "Joint experiments" },
  { ja: "技術顧問", en: "Technical advisory" },
  { ja: "製薬企業とのPoC", en: "Proof of concept with pharma" },
  { ja: "起業・資金調達", en: "Company building and fundraising" },
];
