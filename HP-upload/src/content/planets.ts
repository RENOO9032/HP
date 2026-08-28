import type { PlanetContent, PlanetId } from "@/types/content";

/**
 * 6惑星のコンテンツ。要件定義書 §6 に基づく。
 *
 * 重要な編集ルール:
 * - 未確定の所属・学位・研究成果を断定しない。
 * - 未取得のデータを成果として書かない（特に QUANTUM）。
 * - 本人以外のプライバシーに関わる記述を入れない。
 * 公開前に確定すべき項目は README.md の「公開前チェックリスト」を参照。
 */
export const planets: PlanetContent[] = [
  {
    id: "origin",
    order: 1,
    name: "ORIGIN",
    theme: { ja: "佐賀と原点", en: "Saga and the Starting Point" },
    tagline: {
      ja: "地域とスポーツと医療が交わった場所。",
      en: "Where community, sport, and medicine first met.",
    },
    message: {
      ja: "すべては佐賀から始まりました。サッカーと医学、そして未来を変えるものをつくりたいという気持ち。",
      en: "My journey began in Saga — through football, medicine, and a desire to build something that changes the future.",
    },
    summary: {
      ja: "佐賀で生まれ育ち、サッカーに打ち込み、医学の道に進みました。地域・スポーツ・医療という3つの経験が、いまの価値観の土台になっています。",
      en: "I grew up in Saga, spent my early years in football, and went on to study medicine. Community, sport, and medicine still shape how I think.",
    },
    body: [
      {
        ja: "佐賀県で生まれ育ちました。都市の中心から少し離れた場所で、人と人の距離が近く、誰かの不調がそのまま生活の話になるような環境でした。医療を「特別な専門領域」ではなく「生活の一部」として見る感覚は、この頃に身についたものだと思っています。",
        en: "I was born and raised in Saga Prefecture. It is a place where people live close to one another, and where someone's health is never an abstract topic — it is part of everyday conversation. That is where I learned to see medicine as part of life rather than as a distant specialty.",
      },
      {
        ja: "サガン鳥栖アカデミーでサッカーに取り組み、佐賀北高校で学びました。競技の世界では、身体は毎日変化していて、その変化に気づけるかどうかが結果を左右します。見えている結果の手前に、必ず見えていない過程があるという実感は、このときのものです。",
        en: "I played football in the Sagan Tosu academy and studied at Saga Kita High School. In competitive sport, the body changes every single day, and noticing those changes early is often what decides the outcome. Behind every visible result there is an invisible process — I learned that here first.",
      },
      {
        ja: "その後、佐賀大学医学部医学科で医学を学んでいます。地域、スポーツ、医療。この3つは別々の経歴ではなく、「見えない変化を、手遅れになる前に捉えたい」という一つの関心につながっています。",
        en: "I now study medicine at Saga University, Faculty of Medicine. Community, sport, and medicine are not three separate chapters for me. They converge on a single question: how do we catch an invisible change before it becomes too late?",
      },
    ],
    facts: [
      { ja: "佐賀県出身", en: "From Saga Prefecture, Japan" },
      { ja: "佐賀北高校", en: "Saga Kita High School" },
      {
        ja: "サガン鳥栖アカデミーでのサッカー経験",
        en: "Football with the Sagan Tosu academy",
      },
      {
        ja: "佐賀大学医学部医学科で医学を学ぶ",
        en: "Studying medicine at Saga University, Faculty of Medicine",
      },
    ],
    touch: {
      ja: "ボールが軌道に乗りました。ここから全部が始まっています。",
      en: "The ball found its orbit. Everything started here.",
    },
    accentColor: "#34D399",
  },
  {
    id: "medicine",
    order: 2,
    name: "MEDICINE",
    theme: { ja: "医学", en: "Medicine" },
    tagline: {
      ja: "臨床の問いを、技術と事業へ接続する。",
      en: "Turning clinical questions into technology and ventures.",
    },
    message: {
      ja: "医学が教えてくれたのは、最も重要な問題ほど、十分に早い段階では見えていないということでした。",
      en: "Medicine taught me that the most important problems are often the ones we cannot yet see early enough.",
    },
    summary: {
      ja: "佐賀大学医学部医学科で医学を学んでいます。特に救急医療に関心があり、臨床で出会う問題を研究・技術・事業へ接続することを考えています。",
      en: "I study medicine at Saga University. I am drawn to emergency medicine, and I keep asking how clinical problems can be connected to research, technology, and ventures.",
    },
    body: [
      {
        ja: "佐賀大学医学部医学科で医学を学んでいます。学ぶほどに強くなったのは、医療が「起きたことに対応する技術」として非常に高度である一方、「これから起きることを捉える手段」はまだ限られている、という感覚でした。",
        en: "I study medicine at Saga University, Faculty of Medicine. The more I learn, the more I notice an asymmetry: medicine is extraordinarily good at responding to what has already happened, but our tools for observing what is about to happen are still limited.",
      },
      {
        ja: "救急医療への関心は、その感覚と地続きです。救急では、限られた情報と時間の中で判断を下します。そこでは「まだ検査値に出ていない変化」をどう扱うかが、常に問題になります。",
        en: "My interest in emergency medicine comes from the same place. In emergency care, decisions are made with limited information and limited time, and the hardest question is always how to handle a change that has not yet shown up in the numbers.",
      },
      {
        ja: "臨床上の問題を、臨床の中だけで閉じたくないと考えています。観察して終わりではなく、計測手段をつくり、評価系をつくり、最終的に多くの患者に届く形にする。医学は、そのための出発点であって、到達点ではないと捉えています。",
        en: "I do not want clinical problems to stay inside the clinic. Observing a problem is not enough: it should lead to a way of measuring it, then to a way of evaluating interventions, and finally to something that reaches many patients. For me medicine is the starting point of that path, not its destination.",
      },
    ],
    facts: [
      {
        ja: "佐賀大学医学部医学科に在学",
        en: "Saga University, Faculty of Medicine (in progress)",
      },
      { ja: "救急医療への関心", en: "Interest in emergency medicine" },
      {
        ja: "臨床上の問題を研究・技術・事業へ接続する姿勢",
        en: "Connecting clinical problems to research, technology, and ventures",
      },
    ],
    touch: {
      ja: "脈が返ってきました。ちゃんと動いています。",
      en: "The pulse answers back. It is very much alive.",
    },
    accentColor: "#FB7185",
  },
  {
    id: "fracture",
    order: 3,
    name: "FRACTURE",
    theme: { ja: "個人的な問い", en: "A Personal Question" },
    tagline: {
      ja: "一つの骨折が、研究上の問いに変わった。",
      en: "One fracture became a research question.",
    },
    message: {
      ja: "一つの骨折が問いに変わりました。骨が壊れることを、目に見えるようになる前に観測できないだろうか。",
      en: "A fracture became a question: can we observe bone failure before it becomes visible?",
    },
    summary: {
      ja: "第5中足骨の疲労骨折を経験しました。骨は静的な構造物ではなく、骨吸収と骨形成の収支で絶えず変化しています。その変化を局所的・リアルタイムに捉える手段が、まだ十分ではありません。",
      en: "I experienced a fifth metatarsal stress fracture. Bone is not a static structure — it is a running balance between resorption and formation. What we lack is a way to observe that balance locally and in real time.",
    },
    body: [
      {
        ja: "第5中足骨の疲労骨折を経験しました。ある日突然折れたように感じましたが、実際には、その前から骨の内部で収支が崩れ続けていたはずです。壊れた瞬間ではなく、壊れていく過程こそが本体だった、という感覚が残りました。",
        en: "I experienced a stress fracture of the fifth metatarsal. It felt sudden, but it was not: the internal balance had been tipping for a long time before the break. What stayed with me was the realization that the real event was the process, not the moment.",
      },
      {
        ja: "骨は静的な構造物ではありません。破骨細胞による骨吸収と、骨芽細胞による骨形成が絶えず繰り返され、その収支としてリモデリングが進みます。つまり骨の状態は、常に「動いている量」です。",
        en: "Bone is not a static structure. Osteoclasts resorb it, osteoblasts rebuild it, and remodeling is the running balance between the two. The state of a bone is therefore always a moving quantity.",
      },
      {
        ja: "一方で、いま臨床や研究で広く使われる指標には限界があります。DXAは骨密度という平均的・構造的な情報を与えますが、いま起きている局所の変化を捉えるものではありません。既存の骨代謝マーカーは全身の平均を反映し、時間分解能も高くありません。「どこで、いま、どちら向きに動いているか」を見る手段が足りていないと考えています。",
        en: "The indicators we rely on today have limits. DXA gives structural, averaged information about bone density, but it does not show what is changing right now in a specific location. Established bone turnover markers reflect a whole-body average with limited time resolution. What is missing is a way to see where, right now, and in which direction the balance is moving.",
      },
      {
        ja: "この経験が、単なる怪我の記憶ではなく、研究上の問いになりました。壊れる前の変化を観測できれば、予防も、治療の評価も、変わるはずです。",
        en: "That is how a personal injury turned into a research question. If we can observe the change before the failure, both prevention and the evaluation of treatment should look different.",
      },
    ],
    facts: [
      {
        ja: "第5中足骨疲労骨折の個人的経験",
        en: "Personal experience of a fifth metatarsal stress fracture",
      },
      {
        ja: "骨は破骨細胞と骨芽細胞の収支で常に変化している",
        en: "Bone is a continuous balance between osteoclasts and osteoblasts",
      },
      {
        ja: "DXAや既存マーカーでは局所・リアルタイムの変化を捉えにくい",
        en: "DXA and established markers struggle to capture local, real-time change",
      },
    ],
    touch: {
      ja: "割れ目がひとつ埋まりました。骨はいつも作り直されています。",
      en: "One crack knits closed. Bone is always rebuilding itself.",
    },
    accentColor: "#F5F0E6",
  },
  {
    id: "quantum",
    order: 4,
    name: "QUANTUM",
    theme: { ja: "見えない変化を観測する", en: "Observing the Invisible" },
    tagline: {
      ja: "量子センシングで、細胞内の動態を見る構想。",
      en: "A plan to watch intracellular dynamics with quantum sensing.",
    },
    message: {
      ja: "量子センシングは、生きた細胞の見えない動態を、リアルタイムで観測させてくれるかもしれません。",
      en: "Quantum sensing may let us observe the invisible dynamics of living cells — in real time.",
    },
    summary: {
      ja: "蛍光ナノダイヤモンド（FND）中のNV中心とT1リラクソメトリを用いて、破骨細胞内のROS動態をリアルタイムに計測することを構想しています。現在は研究計画・研究関心の段階です。",
      en: "I am planning research that uses nitrogen-vacancy centers in fluorescent nanodiamonds and T1 relaxometry to measure ROS dynamics inside osteoclasts in real time. This is a research plan and interest, not a completed result.",
    },
    body: [
      {
        ja: "着目しているのは、蛍光ナノダイヤモンド（FND）に含まれる窒素-空孔（NV）中心です。NV中心の電子スピンは、周囲の磁気的な環境に敏感で、その緩和時間T1は近傍の常磁性種の量に応じて短くなります。この性質を利用するのがT1リラクソメトリです。",
        en: "My focus is the nitrogen-vacancy (NV) center inside fluorescent nanodiamonds. The electron spin of an NV center is sensitive to its local magnetic environment, and its relaxation time T1 shortens in the presence of nearby paramagnetic species. T1 relaxometry turns that sensitivity into a measurement.",
      },
      {
        ja: "生物学的に狙いたいのは、破骨細胞内の活性酸素種（ROS）動態です。RANKL刺激による破骨細胞分化では、TRAF6–Rac1–NOXを介したROS産生がシグナルとして働き、NFATc1の発現を経て分化が進むことが知られています。ROSは単なる副産物ではなく、経路の一部です。",
        en: "The biological target is reactive oxygen species (ROS) dynamics inside osteoclasts. In RANKL-induced osteoclast differentiation, ROS produced through the TRAF6–Rac1–NOX axis acts as a signal, feeding into NFATc1 expression and driving differentiation. ROS is not merely a by-product; it is part of the pathway.",
      },
      {
        ja: "ここに量子センシングを持ち込む狙いは明確です。従来の蛍光プローブは退色や積算の問題を抱え、時間を追った定量が難しい場面があります。NV中心は光安定性が高く、原理的には同一細胞を長時間追跡しながら、ナノスケール近傍の環境を読み出せる可能性があります。",
        en: "The reason to bring quantum sensing here is specific. Conventional fluorescent probes suffer from photobleaching and integration artifacts, which makes quantitative time-course work difficult. NV centers are photostable, and in principle they allow the same cell to be followed over time while reading out its nanoscale environment.",
      },
      {
        ja: "その先に置いている構想が、薬効機序の弁別です。破骨細胞に効く薬には、分化そのものを抑えるものと、成熟した細胞の機能を止めるものがあります。最終的な骨吸収量だけを見ると両者は似て見えますが、ROS動態の時間波形は異なるはずです。動態から機序を読み分けられるなら、前臨床評価の解像度が上がります。",
        en: "Beyond measurement, the goal is to distinguish mechanisms of action. Some drugs suppress osteoclast differentiation; others block the function of mature cells. Judged only by final resorption, the two can look alike — but their ROS time courses should differ. If mechanism can be read from dynamics, preclinical evaluation gains resolution.",
      },
      {
        ja: "現時点でこれは研究計画であり、研究上の関心です。ここに書いた内容は、得られたデータの報告ではありません。検証はこれからです。",
        en: "At this point this is a research plan and a research interest. Nothing written here is a report of acquired data. The validation is still ahead.",
      },
    ],
    facts: [
      {
        ja: "蛍光ナノダイヤモンド（FND）とNV中心",
        en: "Fluorescent nanodiamonds (FND) and NV centers",
      },
      { ja: "T1リラクソメトリ", en: "T1 relaxometry" },
      {
        ja: "破骨細胞内ROS動態のリアルタイム計測（構想）",
        en: "Real-time measurement of intracellular ROS dynamics in osteoclasts (planned)",
      },
      {
        ja: "RANKL誘導、TRAF6–Rac1–NOX、NFATc1という研究背景",
        en: "Background: RANKL induction, TRAF6–Rac1–NOX, NFATc1",
      },
      {
        ja: "分化抑制薬と成熟機能阻害薬を動態から弁別する構想",
        en: "Concept: separating differentiation blockers from function blockers by their dynamics",
      },
    ],
    touch: {
      ja: "格子が一斉に光りました。見えなかったものが、見えています。",
      en: "The lattice lights up all at once. What was invisible is showing.",
    },
    accentColor: "#22D3EE",
  },
  {
    id: "venture",
    order: 5,
    name: "VENTURE",
    theme: { ja: "創薬インフラ", en: "Drug Discovery Infrastructure" },
    tagline: {
      ja: "発見で終わらせず、届く仕組みをつくる。",
      en: "Not just a discovery — infrastructure that delivers.",
    },
    message: {
      ja: "目的は発見をひとつ生むことではなく、多くの発見が患者により早く届くための基盤をつくることです。",
      en: "The goal is not only to make a discovery, but to build infrastructure that helps many discoveries reach patients faster.",
    },
    summary: {
      ja: "創薬の前臨床評価を、より速く、より質の高いものにする事業を構想しています。初期テーマは、量子センシングを用いた薬効評価・CRO型サービスです。",
      en: "I am designing a venture that makes preclinical evaluation in drug discovery faster and better. The first theme is a CRO-style service for drug efficacy evaluation built on quantum sensing.",
    },
    body: [
      {
        ja: "研究を論文で終わらせたくない、という気持ちがあります。優れた計測手段が生まれても、それが特定の研究室の中だけで使われるなら、患者に届くまでの時間はほとんど変わりません。技術を、誰もが使える評価基盤にする必要があります。",
        en: "I do not want research to end at publication. Even an excellent measurement method changes little for patients if it stays inside one laboratory. The technology has to become an evaluation platform that others can use.",
      },
      {
        ja: "初期のテーマとして考えているのは、量子センシングを用いた薬効評価と、それをサービスとして提供するCRO型の事業です。細胞レベルの動態を時間軸で捉えられるなら、候補化合物の絞り込みや、機序の理解を、より早い段階で行えるはずです。",
        en: "The initial theme is drug efficacy evaluation using quantum sensing, offered as a CRO-style service. If cellular dynamics can be captured along a time axis, candidate triage and mechanistic understanding can both happen earlier than they do today.",
      },
      {
        ja: "その先に置いているのは、より広い創薬インフラです。AIによる候補探索、細胞評価、薬効評価、そして治験支援までを、分断されたステップではなく一つの流れとしてつなぐこと。前臨床の質が上がれば、後段の失敗コストは下がります。",
        en: "Further out, the aim is broader drug discovery infrastructure: connecting AI-driven candidate search, cell-based assessment, efficacy evaluation, and clinical trial support into one continuous flow instead of disconnected steps. Better preclinical quality lowers the cost of late-stage failure.",
      },
      {
        ja: "そのため、製薬企業との共同研究や有償PoCに強い関心があります。実際の課題に接続されない技術は、評価基盤になりません。",
        en: "That is why I am actively interested in joint research and paid proofs of concept with pharmaceutical companies. A technology that is never connected to a real problem does not become a platform.",
      },
    ],
    facts: [
      {
        ja: "創薬の前臨床評価を速く、質の高いものにする構想",
        en: "Making preclinical evaluation faster and higher quality",
      },
      {
        ja: "初期テーマ: 量子センシングを使った薬効評価・CRO型サービス",
        en: "First theme: quantum-sensing-based efficacy evaluation, CRO-style",
      },
      {
        ja: "将来: AI創薬、候補探索、薬効評価、治験支援をつなぐ創薬インフラ",
        en: "Long term: infrastructure linking AI discovery, candidate search, efficacy evaluation, and trials",
      },
      {
        ja: "製薬企業との共同研究・有償PoCへの関心",
        en: "Open to joint research and paid PoCs with pharma",
      },
    ],
    touch: {
      ja: "流れが加速しました。ここを速くするほど、届くのが早くなります。",
      en: "The pipeline speeds up. The faster this runs, the sooner things arrive.",
    },
    accentColor: "#FBBF24",
  },
  {
    id: "horizon",
    order: 6,
    name: "HORIZON",
    theme: { ja: "未来と連絡先", en: "Horizon and Contact" },
    tagline: {
      ja: "この辺境を一緒に探索する人を探しています。",
      en: "Looking for people to explore this frontier with.",
    },
    message: {
      ja: "この辺境を一緒に探索したいと思う人を探しています。",
      en: "I am looking for people who want to explore this frontier together.",
    },
    summary: {
      ja: "長期的には、世界規模で使われる創薬インフラをつくりたいと考えています。そのために、研究・共同実験・技術顧問・製薬PoC・起業や資金調達の面で、一緒に動ける人を探しています。",
      en: "In the long run I want to build drug discovery infrastructure used at global scale. To get there I am looking for collaborators in research, joint experiments, technical advisory, pharma PoCs, and company building.",
    },
    body: [
      {
        ja: "長期の目標は、世界規模で使われる創薬インフラをつくることです。特定の疾患や特定の技術に閉じるのではなく、多くの研究と多くの開発が乗れる土台にしたいと考えています。",
        en: "The long-term goal is drug discovery infrastructure used at global scale — not closed around one disease or one technique, but a foundation that many research programs and many development pipelines can run on.",
      },
      {
        ja: "そこへ向かう道筋は、まだ全部は見えていません。だからこそ、いま必要なのは、同じ方向を向いて具体的に手を動かせる相手です。研究の議論、共同実験、技術的な助言、製薬企業とのPoC、そして起業や資金調達。どの入口からでも構いません。",
        en: "I cannot yet see the whole path. That is exactly why the thing I need now is people who face the same direction and are willing to work on something concrete: research discussion, joint experiments, technical advice, PoCs with pharmaceutical companies, or company building and fundraising. Any door works.",
      },
      {
        ja: "見えないものを観測できるようにすることは、それ自体が目的ではありません。観測できるようになったあとに、何を変えられるか。そこに関心があります。",
        en: "Making the invisible observable is not the goal in itself. What matters is what becomes possible once it is observable. That is where my interest lies.",
      },
    ],
    facts: [
      {
        ja: "世界規模の創薬インフラをつくるという長期ビジョン",
        en: "Long-term vision: drug discovery infrastructure at global scale",
      },
      {
        ja: "探している協力: 研究、共同実験、技術顧問、製薬PoC、起業・資金調達",
        en: "Seeking: research, joint experiments, technical advisory, pharma PoCs, founding and fundraising",
      },
    ],
    touch: {
      ja: "信号を送りました。いつか誰かが受け取ります。",
      en: "Signal sent. Someone will pick it up.",
    },
    accentColor: "#8B5CF6",
  },
];

export const planetOrder: PlanetId[] = planets
  .slice()
  .sort((a, b) => a.order - b.order)
  .map((planet) => planet.id);

export const planetsById: Record<PlanetId, PlanetContent> = planets.reduce(
  (acc, planet) => {
    acc[planet.id] = planet;
    return acc;
  },
  {} as Record<PlanetId, PlanetContent>,
);

export function isPlanetId(value: string): value is PlanetId {
  return planetOrder.includes(value as PlanetId);
}

export function getNextPlanetId(current: PlanetId): PlanetId {
  const index = planetOrder.indexOf(current);
  return planetOrder[(index + 1) % planetOrder.length];
}
