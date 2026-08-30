import type {
  LocalizedText,
  ProfileHighlight,
  ProfileSection,
} from "@/types/content";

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
 * 要件定義書 §7.4 の掲載順（About → Medicine → Research Question →
 * Quantum Sensing Project → Venture Vision）を保ったまま、
 * 来歴・物理・関心ごとを追加して説明を厚くしている。
 *
 * 編集ルールは planets.ts と同じ:
 * - 未確定の所属・学位・研究成果を断定しない。
 * - 未取得のデータを成果として書かない（physics / quantum-sensing）。
 * - 提供していないサービスを提供中のように書かない（drug-discovery-tech）。
 */
export const profileSections: ProfileSection[] = [
  {
    id: "about",
    heading: { ja: "概要", en: "About" },
    accentColor: "#F8FAFC",
    lead: {
      ja: "医学・物理・事業という3つの入口を、一つの問いでつないでいます。",
      en: "Medicine, physics, and business — three doors into a single question.",
    },
    paragraphs: [
      {
        ja: "佐賀県で生まれ育ち、サッカーに打ち込んだのち、佐賀大学医学部医学科で医学を学んでいます。地域、スポーツ、医療という3つの経験は、私にとって別々の経歴ではありません。いずれも「見えない変化を、手遅れになる前に捉えたい」という一つの関心につながっています。",
        en: "I grew up in Saga Prefecture, spent my early years in football, and now study medicine at Saga University, Faculty of Medicine. Community, sport, and medicine are not three separate chapters for me — they converge on one question: how do we catch an invisible change before it is too late?",
      },
      {
        ja: "現在の関心は、量子センシングによる細胞動態の計測と、それを創薬の評価基盤へ広げることにあります。研究を論文で終わらせず、多くの発見が患者に届くまでの時間を短くする仕組みをつくりたいと考えています。",
        en: "Today my work centers on measuring cellular dynamics with quantum sensing, and on extending that into an evaluation platform for drug discovery. I want research to go beyond publication and shorten the time it takes for discoveries to reach patients.",
      },
      {
        ja: "このページは、来歴、医学、問い、物理、計測プロジェクト、創薬テック、関心ごと、連絡先の順に並んでいます。各セクションの1行目だけを追っても筋が通るように書いているので、必要なところだけ読んでもらえれば十分です。",
        en: "This page runs in order: background, medicine, the question, physics, the measurement project, drug discovery tech, interests, and contact. The first line of each section carries the argument on its own, so reading only what you need is fine.",
      },
    ],
    highlights: [
      {
        label: { ja: "医学", en: "Medicine" },
        detail: {
          ja: "佐賀大学医学部医学科で学んでいます。救急医療に関心があります。",
          en: "Studying at Saga University, Faculty of Medicine, with an interest in emergency medicine.",
        },
      },
      {
        label: { ja: "物理・計測", en: "Physics and measurement" },
        detail: {
          ja: "蛍光ナノダイヤモンド中のNV中心と、T1リラクソメトリという読み出し方。",
          en: "NV centers in fluorescent nanodiamonds, read out through T1 relaxometry.",
        },
      },
      {
        label: { ja: "創薬テック", en: "Drug discovery tech" },
        detail: {
          ja: "前臨床の薬効評価をサービスとして提供するCRO型事業を構想しています。",
          en: "Designing a CRO-style business that offers preclinical efficacy evaluation as a service.",
        },
      },
    ],
  },
  {
    id: "background",
    heading: { ja: "来歴", en: "Background" },
    accentColor: "#34D399",
    lead: {
      ja: "佐賀 → サッカー → 医学 → 骨折 → 量子センシング → 創薬インフラ。",
      en: "Saga, football, medicine, a fracture, quantum sensing, and now infrastructure.",
    },
    paragraphs: [
      {
        ja: "佐賀県で生まれ育ちました。都市の中心から少し離れた、人と人の距離が近い場所です。誰かの不調がそのまま生活の話になる環境だったので、医療を「特別な専門領域」ではなく「生活の一部」として見る感覚は、この頃に身についたと思っています。",
        en: "I was born and raised in Saga Prefecture, a little away from the city center, where people live close to one another. Someone's ill health was never an abstract topic there; it was part of everyday conversation. That is where I learned to see medicine as part of life rather than as a distant specialty.",
      },
      {
        ja: "サガン鳥栖アカデミーでサッカーに取り組み、佐賀北高校で学びました。競技の世界では身体が毎日変化していて、その変化に気づけるかどうかが結果を左右します。見えている結果の手前には必ず見えていない過程がある、という実感はこのときのものです。",
        en: "I played football in the Sagan Tosu academy and studied at Saga Kita High School. In competitive sport the body changes every single day, and noticing those changes early is often what decides the outcome. Behind every visible result there is an invisible process — I learned that here first.",
      },
      {
        ja: "学生時代には、医学部受験向けの教育事業を立ち上げて経営した経験があります。良い中身をつくることと、それが誰かに届くことは別の問題である。技術と同じくらい届け方を考える時間になりました。いま事業の側から創薬を見ているのは、この経験と地続きです。",
        en: "As a student I founded and ran an education business for medical school applicants. Making something good and getting it to the people who need it turned out to be two different problems, and that lesson has stayed with me. It is a direct line from there to why I now look at drug discovery from the business side as well.",
      },
      {
        ja: "現在は佐賀大学医学部医学科で医学を学んでいます。第5中足骨の疲労骨折を経験したことが研究上の問いに変わり、量子センシングという観測手段にたどり着き、いまはその計測を創薬の評価基盤へ広げる構想を進めています。",
        en: "I now study medicine at Saga University, Faculty of Medicine. A stress fracture of my fifth metatarsal turned into a research question, that question led me to quantum sensing, and I am now working to extend that measurement into an evaluation platform for drug discovery.",
      },
    ],
    highlights: [
      {
        label: { ja: "出身", en: "From" },
        detail: { ja: "佐賀県", en: "Saga Prefecture, Japan" },
      },
      {
        label: { ja: "競技・学校", en: "Sport and school" },
        detail: {
          ja: "サガン鳥栖アカデミーでサッカー / 佐賀北高校",
          en: "Football in the Sagan Tosu academy / Saga Kita High School",
        },
      },
      {
        label: { ja: "学び", en: "Study" },
        detail: {
          ja: "佐賀大学医学部医学科に在学",
          en: "Saga University, Faculty of Medicine (in progress)",
        },
      },
      {
        label: { ja: "事業経験", en: "Venture experience" },
        detail: {
          ja: "学生時代に医学部受験向けの教育事業を立ち上げ、経営",
          en: "Founded and ran an education business for medical school applicants",
        },
      },
      {
        label: { ja: "いま", en: "Now" },
        detail: {
          ja: "破骨細胞内ROS動態の計測構想と、創薬インフラ事業の構想",
          en: "A measurement plan for ROS dynamics in osteoclasts, and a drug discovery infrastructure venture",
        },
      },
    ],
    note: {
      ja: "年月は、確認できたものだけを下のTimelineに載せています。",
      en: "Dates appear in the Timeline below only where they are confirmed.",
    },
  },
  {
    id: "medicine",
    heading: { ja: "医学", en: "Medicine" },
    accentColor: "#FB7185",
    lead: {
      ja: "起きたことに対応する力に比べて、これから起きることを捉える手段はまだ限られています。",
      en: "Medicine responds superbly to what has happened; our tools for what is about to happen lag behind.",
    },
    paragraphs: [
      {
        ja: "佐賀大学医学部医学科で医学を学んでいます。学ぶほどに強くなったのは、医療が「起きたことに対応する技術」としては非常に高度である一方、「これから起きることを捉える手段」はまだ限られている、という感覚でした。",
        en: "I study medicine at Saga University, Faculty of Medicine. The more I learn, the more I notice an asymmetry: medicine is extraordinarily good at responding to what has already happened, but our tools for observing what is about to happen remain limited.",
      },
      {
        ja: "特に救急医療に関心があります。限られた情報と時間の中で判断を下す場面では、「まだ検査値に出ていない変化」をどう扱うかが常に問題になります。数字が動いたときには、すでに身体の側では変化が進んでいる。その時間差をどう埋めるかが、救急という現場が突きつけてくる問いだと感じています。",
        en: "I am particularly drawn to emergency medicine, where decisions are made with limited information and limited time, and where the hardest question is always how to handle a change that has not yet appeared in the numbers. By the time a value moves, the body has already been moving for a while. Closing that lag is the question the emergency setting keeps putting in front of me.",
      },
      {
        ja: "臨床で出会うこうした問題を、臨床の中だけで閉じたくないと考えています。観察して終わりにするのではなく、計測手段をつくり、評価系をつくり、最終的に多くの患者に届く形にする。医学は、私にとってその出発点であって到達点ではありません。",
        en: "I do not want problems like these to stay inside the clinic. Observing one is not enough: it should lead to a way of measuring it, then to a way of evaluating interventions, and finally to something that reaches many patients. For me medicine is the starting point of that path, not its destination.",
      },
    ],
    highlights: [
      {
        label: { ja: "在学", en: "Enrolled" },
        detail: {
          ja: "佐賀大学医学部医学科",
          en: "Saga University, Faculty of Medicine",
        },
      },
      {
        label: { ja: "関心領域", en: "Focus" },
        detail: {
          ja: "救急医療 — 限られた情報と時間の中での判断",
          en: "Emergency medicine — decisions under limited information and time",
        },
      },
      {
        label: { ja: "姿勢", en: "Approach" },
        detail: {
          ja: "臨床の問題を、計測手段と評価系へ接続する",
          en: "Connecting clinical problems to measurement methods and evaluation systems",
        },
      },
    ],
  },
  {
    id: "research-question",
    heading: { ja: "問い", en: "Research Question" },
    accentColor: "#F5F0E6",
    lead: {
      ja: "壊れた瞬間ではなく、壊れていく過程を見たい。",
      en: "The event worth watching is the process, not the moment of failure.",
    },
    paragraphs: [
      {
        ja: "第5中足骨の疲労骨折を経験しました。ある日突然折れたように感じましたが、実際にはその前から骨の内部で収支が崩れ続けていたはずです。壊れた瞬間ではなく、壊れていく過程こそが本体でした。",
        en: "I experienced a stress fracture of the fifth metatarsal. It felt sudden, but it was not — the internal balance had been tipping long before the break. The real event was the process, not the moment.",
      },
      {
        ja: "骨は静的な構造物ではなく、破骨細胞による骨吸収と骨芽細胞による骨形成の収支として、絶えずリモデリングされています。つまり骨の状態は、いつでも「動いている量」です。",
        en: "Bone is not static: it is continuously remodeled as a balance between osteoclastic resorption and osteoblastic formation. The state of a bone is therefore always a moving quantity.",
      },
      {
        ja: "そう考えると、問いは「骨が強いか弱いか」ではなくなります。「どこで、いま、どちら向きに動いているか」。この形で問い直したときに、既存の指標では届かない範囲があることが見えてきました。",
        en: "Put that way, the question stops being whether a bone is strong or weak. It becomes: where, right now, and in which direction is it moving? Asked in that form, the gap left by our existing indicators becomes visible.",
      },
    ],
    bullets: [
      {
        ja: "DXAは平均的・構造的な情報を与えるが、いま起きている局所の変化は示さない",
        en: "DXA gives averaged, structural information, but not the local change happening right now",
      },
      {
        ja: "既存の骨代謝マーカーは全身の平均を反映し、時間分解能も高くない",
        en: "Established bone turnover markers reflect a whole-body average with limited time resolution",
      },
      {
        ja: "「どこで、いま、どちら向きに動いているか」を見る手段が足りていない",
        en: "What is missing is a way to see where, right now, and in which direction the balance is moving",
      },
    ],
  },
  {
    id: "physics",
    heading: { ja: "物理", en: "Physics" },
    accentColor: "#8B5CF6",
    lead: {
      ja: "医学の問いを、物理量として測れる形に置き換えるために物理を使っています。",
      en: "Physics is how I restate a medical question as something measurable.",
    },
    paragraphs: [
      {
        ja: "「見えない」という言葉は、多くの場合「対象が存在しない」ではなく「その対象に触れる測り方がない」という意味です。だから最初にやるべきなのは、生物学の言葉で書かれた問いを、物理量の言葉へ翻訳することだと考えています。どんな物理量なら、いま知りたい変化と結びつくのか。",
        en: "“Invisible” usually does not mean that nothing is there — it means we have no way of touching it with a measurement. So the first task is to translate a question written in the language of biology into the language of physical quantities: which measurable quantity is actually coupled to the change I want to see?",
      },
      {
        ja: "その翻訳先として見ているのが、ダイヤモンド中の窒素-空孔（NV）中心です。格子の炭素が窒素に置き換わり、その隣が空孔になった点欠陥で、負に帯電したNV中心の基底状態は電子スピン三重項（S=1）をとります。磁場がなくても ms=0 と ms=±1 は約2.87 GHz離れており、これをゼロ磁場分裂と呼びます。",
        en: "The target of that translation is the nitrogen-vacancy (NV) center in diamond: a point defect where a lattice carbon is replaced by nitrogen and the adjacent site is vacant. The ground state of the negatively charged NV center is an electron spin triplet (S = 1), and even without an applied field the ms = 0 and ms = ±1 levels sit about 2.87 GHz apart — the zero-field splitting.",
      },
      {
        ja: "扱いやすさの理由は読み出し方にあります。緑色のレーザーで励起するとスピンは ms=0 に偏極し、蛍光の明るさがスピン状態によって変わるため、スピンの状態を光で読み取れます（光検出磁気共鳴、ODMR）。しかも室温で動作します。極低温も、強い外部磁場も要りません。",
        en: "What makes it workable is the readout. Green laser illumination polarizes the spin into ms = 0, and the fluorescence is brighter for ms = 0 than for ms = ±1, so the spin state can simply be read with light — optically detected magnetic resonance, or ODMR. And it works at room temperature: no cryogenics, no strong external field.",
      },
      {
        ja: "偏極させたスピンは、周囲の磁気的なゆらぎを受けながら熱平衡へ戻っていきます。その時定数が縦緩和時間 T1 です。近傍に不対電子を持つ常磁性種（多くのフリーラジカルや遷移金属イオンなど）があると、NV中心の遷移周波数付近の磁気ノイズが増え、T1は短くなります。この短縮を読むことで、数ナノメートル程度の近傍環境を推定するのがT1リラクソメトリです。位相の保持時間であるT2は、交流磁場の計測に使われます。",
        en: "A polarized spin then relaxes back toward thermal equilibrium under the magnetic fluctuations around it, with a time constant T1, the longitudinal relaxation time. Nearby paramagnetic species carrying unpaired electrons — many free radicals, transition metal ions — add magnetic noise near the NV transition frequency, and T1 shortens. Reading that shortening to infer the environment within a few nanometers is T1 relaxometry. T2, the phase coherence time, is instead used for AC magnetometry.",
      },
      {
        ja: "ナノダイヤモンドを使うのは、格子に守られたNV中心が光退色しないためです。蛍光色素では難しい「同じ対象を、褪せさせずに、時間を追って測る」ことに向いており、粒子として細胞に取り込ませ、内部から近傍を読み出す構成が取りうると考えています。",
        en: "The reason to use nanodiamonds is that an NV center protected by the lattice does not photobleach. That suits something fluorescent dyes struggle with — following the same target over time without fading — and it allows particles to be taken up by cells and read out from the inside.",
      },
    ],
    highlights: [
      {
        label: { ja: "NV中心", en: "NV center" },
        detail: {
          ja: "ダイヤモンド中の窒素-空孔欠陥。室温で扱える電子スピン。",
          en: "A nitrogen-vacancy defect in diamond: an electron spin you can work with at room temperature.",
        },
      },
      {
        label: { ja: "ODMR", en: "ODMR" },
        detail: {
          ja: "蛍光の明るさの違いからスピン共鳴を読み出す手法。",
          en: "Reading spin resonance from a difference in fluorescence brightness.",
        },
      },
      {
        label: { ja: "T1", en: "T1" },
        detail: {
          ja: "縦緩和時間。近傍の常磁性種が増えるほど短くなる。",
          en: "The longitudinal relaxation time; it shortens as nearby paramagnetic species increase.",
        },
      },
      {
        label: { ja: "T2", en: "T2" },
        detail: {
          ja: "位相の保持時間。交流磁場の計測に用いられる。",
          en: "The phase coherence time, used for measuring AC magnetic fields.",
        },
      },
      {
        label: { ja: "FND", en: "FND" },
        detail: {
          ja: "蛍光ナノダイヤモンド。光退色せず、細胞に取り込ませられる。",
          en: "Fluorescent nanodiamond: photostable, and small enough for cells to take up.",
        },
      },
    ],
    note: {
      ja: "ここに書いたのは公開されている物理の原理です。特定の装置構成や、取得したデータの説明ではありません。",
      en: "What is written here is published physics — not a description of a particular instrument, nor of data I have acquired.",
    },
  },
  {
    id: "quantum-sensing",
    heading: { ja: "量子センシング計画", en: "Quantum Sensing Project" },
    accentColor: "#22D3EE",
    lead: {
      ja: "破骨細胞内のROS動態を、同じ細胞を追いながら時間軸で捉える構想です。",
      en: "A plan to follow ROS dynamics inside osteoclasts over time, in the same cell.",
    },
    paragraphs: [
      {
        ja: "生物学的な対象は、破骨細胞内の活性酸素種（ROS）動態です。RANKL刺激による破骨細胞分化では、TRAF6–Rac1–NOXを介したROS産生がシグナルとして働き、NFATc1の発現を経て分化が進むことが知られています。ROSは単なる副産物ではなく、経路の一部です。",
        en: "The biological target is reactive oxygen species (ROS) dynamics inside osteoclasts. In RANKL-induced differentiation, ROS generated through the TRAF6–Rac1–NOX axis acts as a signal, feeding into NFATc1 expression and driving differentiation. ROS is not merely a by-product; it is part of the pathway.",
      },
      {
        ja: "ここに量子センシングを持ち込む狙いは具体的です。従来の蛍光プローブは退色や積算の問題を抱え、時間を追った定量が難しい場面があります。NV中心は光安定性が高く、原理的には同一細胞を追跡しながらナノスケール近傍の環境を読み出せる可能性があります。なお磁気的に見える対象になるのは、ROSのうち不対電子を持つ種です。",
        en: "The reason to bring quantum sensing here is specific. Conventional fluorescent probes suffer from photobleaching and integration artifacts, which makes quantitative time courses difficult. NV centers are photostable, and in principle they allow the same cell to be followed while reading out its nanoscale environment. It is worth being precise: what is magnetically visible is the subset of ROS that carries unpaired electrons.",
      },
      {
        ja: "その先に置いているのが、薬効機序の弁別です。破骨細胞に効く薬には、分化そのものを抑えるものと、成熟した細胞の機能を止めるものがあります。最終的な骨吸収量だけを見ると両者は似て見えますが、ROS動態の時間波形は異なるはずです。動態から機序を読み分けられるなら、前臨床評価の解像度が上がります。",
        en: "Beyond measurement lies the goal of separating mechanisms of action. Some drugs suppress osteoclast differentiation; others block the function of mature cells. Judged only by final resorption they can look alike, yet their ROS time courses should differ. If mechanism can be read from dynamics, preclinical evaluation gains resolution.",
      },
      {
        ja: "計測として成立させるには、詰めるべき点がいくつもあります。ナノダイヤモンドの取り込み量や細胞内での局在のばらつき、粒子そのものが細胞に与える影響、温度やpHの寄与、そして刺激を与えていない対照との比較。T1が短くなったという観測が、狙った常磁性種の増加を意味すると言えるのか。そこを切り分ける設計が本体だと考えています。",
        en: "Making this hold up as a measurement means settling a list of things first: how much nanodiamond each cell takes up and where it ends up, what the particles themselves do to the cell, the contribution of temperature and pH, and the comparison against unstimulated controls. Does an observed shortening of T1 actually mean more of the species I care about? Designing the controls that separate those cases is the real work.",
      },
    ],
    highlights: [
      {
        label: { ja: "対象", en: "Target" },
        detail: {
          ja: "破骨細胞内のROS動態",
          en: "ROS dynamics inside osteoclasts",
        },
      },
      {
        label: { ja: "手法", en: "Method" },
        detail: {
          ja: "蛍光ナノダイヤモンド中のNV中心によるT1リラクソメトリ",
          en: "T1 relaxometry with NV centers in fluorescent nanodiamonds",
        },
      },
      {
        label: { ja: "背景", en: "Background" },
        detail: {
          ja: "RANKL誘導、TRAF6–Rac1–NOX、NFATc1",
          en: "RANKL induction, the TRAF6–Rac1–NOX axis, NFATc1",
        },
      },
      {
        label: { ja: "狙い", en: "Goal" },
        detail: {
          ja: "分化抑制薬と成熟機能阻害薬を、時間波形から弁別する",
          en: "Separating differentiation blockers from function blockers by their time courses",
        },
      },
      {
        label: { ja: "段階", en: "Status" },
        detail: {
          ja: "研究計画・研究関心の段階",
          en: "A research plan and interest",
        },
      },
    ],
    note: {
      ja: "現時点でこれは研究計画であり、研究上の関心です。ここに書いた内容は、取得済みデータの報告ではありません。検証はこれからです。",
      en: "At this point this is a research plan and a research interest. Nothing written here is a report of acquired data; the validation is still ahead.",
    },
  },
  {
    id: "drug-discovery-tech",
    heading: { ja: "創薬テック", en: "Venture Vision" },
    accentColor: "#FBBF24",
    lead: {
      ja: "計測を一つの研究室の中で終わらせず、創薬の評価基盤にすることを考えています。",
      en: "Turning a measurement into an evaluation platform, instead of leaving it in one lab.",
    },
    paragraphs: [
      {
        ja: "優れた計測手段が生まれても、それが特定の研究室の中だけで使われるなら、患者に届くまでの時間はほとんど変わりません。技術は、誰もが使える評価基盤になって初めて時間を短くします。",
        en: "Even an excellent measurement method changes little for patients if it stays inside one laboratory. A technology only starts saving time once it becomes an evaluation platform others can use.",
      },
      {
        ja: "初期テーマとして考えているのは、量子センシングを用いた薬効評価を、サービスとして提供するCRO型の事業です。想定しているのは製薬企業、バイオベンチャー、そしてアカデミアの研究室。渡したいのは「効いた・効かなかった」という結論だけでなく、動態の時間波形と、そこから読める機序の違いです。",
        en: "The initial theme is a CRO-style business that offers quantum-sensing-based efficacy evaluation as a service, aimed at pharmaceutical companies, biotech startups, and academic labs. What I want to hand back is not only whether a compound worked, but the time course of the dynamics and the difference in mechanism that can be read from it.",
      },
      {
        ja: "なぜ前臨床なのか。開発の後期で失敗すると、費用も時間も大きく失われます。前臨床の解像度が上がれば、進めるべき候補と落とすべき候補の判断が早くなり、後段の失敗コストは下がります。評価の質は、それ自体が創薬の速度です。",
        en: "Why preclinical? Because failure late in development is expensive in both money and years. Better resolution earlier means deciding sooner which candidates to advance and which to drop, which lowers the cost of late-stage failure. The quality of evaluation is itself a determinant of speed.",
      },
      {
        ja: "進め方としては、いきなり大きな設備投資をするのではなく、共同研究と有償PoCから始めるのが現実的だと考えています。実際の課題に接続されない技術は、評価基盤になりません。誰の、どの判断を、どれだけ早くするのか。そこを具体的に決めることから始めたいと考えています。",
        en: "In practice I would rather start from joint research and paid proofs of concept than from heavy capital expenditure. A technology that is never connected to a real problem does not become a platform. Whose decision, exactly, does this make faster, and by how much? That is the question I want to answer concretely first.",
      },
      {
        ja: "その先には、より広い創薬インフラを置いています。AIによる候補探索、細胞評価、薬効評価、治験支援までを、分断されたステップではなく一つの流れとしてつなぐこと。候補を出す速度が上がるほど、評価する側が律速になります。生成と評価は、同じ速度で進む必要があります。",
        en: "Further out sits broader drug discovery infrastructure: linking AI-driven candidate search, cell-based assessment, efficacy evaluation, and clinical trial support into one continuous flow rather than disconnected steps. The faster candidates are generated, the more evaluation becomes the bottleneck — generation and evaluation have to move at the same speed.",
      },
    ],
    highlights: [
      {
        label: { ja: "初期テーマ", en: "First theme" },
        detail: {
          ja: "量子センシングを用いた薬効評価のCRO型サービス",
          en: "A CRO-style service for quantum-sensing-based efficacy evaluation",
        },
      },
      {
        label: { ja: "想定する相手", en: "Who it is for" },
        detail: {
          ja: "製薬企業、バイオベンチャー、アカデミアの研究室",
          en: "Pharmaceutical companies, biotech startups, and academic labs",
        },
      },
      {
        label: { ja: "提供したい価値", en: "What it offers" },
        detail: {
          ja: "最終的な量ではなく、動態の時間波形から機序を弁別する",
          en: "Mechanism read from the time course of the dynamics, not just an endpoint number",
        },
      },
      {
        label: { ja: "進め方", en: "How it starts" },
        detail: {
          ja: "共同研究と有償PoCから始める",
          en: "From joint research and paid proofs of concept",
        },
      },
      {
        label: { ja: "長期", en: "Long term" },
        detail: {
          ja: "候補探索から治験支援までを一つの流れにする創薬インフラ",
          en: "Infrastructure linking candidate search through to clinical trial support",
        },
      },
    ],
    note: {
      ja: "事業は構想・準備の段階です。提供中のサービスや、達成済みの実績の告知ではありません。",
      en: "The venture is at the planning stage. This is not an announcement of a service on offer or of results already achieved.",
    },
  },
  {
    id: "interests",
    heading: { ja: "関心ごと", en: "Interests" },
    accentColor: "#22D3EE",
    lead: {
      ja: "分野は違って見えても、同じ問いに効いてくる話題を追っています。",
      en: "Topics that look unrelated but all bear on the same question.",
    },
    paragraphs: [
      {
        ja: "関心の中心は一つです。見えない変化を、手遅れになる前に捉えること。そこから眺めると、遠くにある分野の話題が、同じ問いの別の面として見えてきます。以下は、そういう意味で追いかけている話題です。",
        en: "There is really only one interest: catching an invisible change before it is too late. Seen from there, topics that sit far apart start to look like different faces of the same question. These are the ones I follow in that sense.",
      },
    ],
    highlights: [
      {
        label: { ja: "AI創薬", en: "AI in drug discovery" },
        detail: {
          ja: "候補を出す速度が上がるほど、評価する側が律速になります。生成と評価のどちらが遅れているのかに関心があります。",
          en: "The faster candidates are generated, the more evaluation becomes the bottleneck. I am interested in which side is currently behind.",
        },
      },
      {
        label: {
          ja: "量子技術の社会実装",
          en: "Quantum technology in practice",
        },
        detail: {
          ja: "計算より先に、センシングのほうが現場に届きやすいのではないか、という見立てを持っています。",
          en: "My hunch is that sensing reaches real settings sooner than computation does.",
        },
      },
      {
        label: { ja: "計測とセンサ", en: "Measurement and sensors" },
        detail: {
          ja: "新しい指標は、たいてい新しい測り方からしか生まれません。何が測れるようになったかを追うと、次に何が問えるかが見えます。",
          en: "New indicators almost always come from new ways of measuring. Watching what becomes measurable shows what can be asked next.",
        },
      },
      {
        label: {
          ja: "ラボの自動化と再現性",
          en: "Lab automation and reproducibility",
        },
        detail: {
          ja: "前臨床の数字を信じられるかどうかは、手順がどれだけ揃っているかに強く依存します。",
          en: "Whether preclinical numbers can be trusted depends heavily on how consistently the protocol is executed.",
        },
      },
      {
        label: {
          ja: "医療データと評価の制度",
          en: "Health data and regulation",
        },
        detail: {
          ja: "良い技術でも、評価の枠組みに乗らなければ患者には届きません。制度は技術の外側ではなく、経路の一部だと考えています。",
          en: "A good technology that does not fit an evaluation framework never reaches patients. Regulation is part of the path, not something outside it.",
        },
      },
      {
        label: {
          ja: "スポーツと身体のモニタリング",
          en: "Sport and body monitoring",
        },
        detail: {
          ja: "疲労や骨の変化を壊れる前に捉えるという問いは、競技の現場と地続きです。私の出発点でもあります。",
          en: "Catching fatigue or bone change before something breaks is the same question competitive sport asks — and it is where I started.",
        },
      },
      {
        label: { ja: "教育と伝え方", en: "Education and communication" },
        detail: {
          ja: "難しいものを、伝わる形に置き換える作業そのものに関心があります。教育事業をやっていた頃からずっとです。",
          en: "I am drawn to the work of turning something difficult into a form that lands. That has not changed since I ran an education business.",
        },
      },
    ],
    note: {
      ja: "これらは関心であって、専門性の主張ではありません。むしろ、詳しい方と話してみたい領域として書いています。",
      en: "These are interests, not claims of expertise — if anything, they are the areas where I would most like to talk to someone who knows more.",
    },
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

/**
 * 連絡先セクションの補足。
 * 最初のメールに何を書いてもらえると話が早いか、という案内。
 */
export const contactGuide: {
  lead: LocalizedText;
  tips: ProfileHighlight[];
  note: LocalizedText;
} = {
  lead: {
    ja: "はじめての連絡でも、次の3つが書いてあると、こちらから具体的な返事ができます。",
    en: "Even for a first message, these three things let me reply with something concrete.",
  },
  tips: [
    {
      label: { ja: "ご用件", en: "What you have in mind" },
      detail: {
        ja: "研究の議論、共同実験、技術的な助言、PoC、起業や資金調達。どれに近いかだけで十分です。",
        en: "Research discussion, joint experiments, technical advice, a PoC, company building — just which one it is closest to.",
      },
    },
    {
      label: { ja: "背景", en: "Where you are coming from" },
      detail: {
        ja: "ご所属や、いま扱われている対象。重なる部分が見つけやすくなります。",
        en: "Your affiliation and what you are working on, so the overlap is easier to find.",
      },
    },
    {
      label: { ja: "希望する形", en: "What would help" },
      detail: {
        ja: "オンラインで話す、資料を送る、まず質問に答える。ご希望に合わせます。",
        en: "A call, a document, or simply answering your questions first — whichever suits you.",
      },
    },
  ],
  note: {
    ja: "研究計画や事業構想については、公開できる範囲でお話しします。まだ検証前の内容が多いことは、あらかじめお伝えしておきます。",
    en: "I am glad to discuss the research plan and the venture as far as I can share them — with the caveat that much of it is still ahead of validation.",
  },
};
