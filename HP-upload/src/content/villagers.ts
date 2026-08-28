import type { LocalizedText } from "@/types/content";
import type { Vec3 } from "@/lib/scene";

/**
 * この宇宙都市に住んでいる人たち。
 *
 * ▼ いちばん大事なルール
 * 住人に、Rentaro を紹介する役割を持たせないこと。
 * 研究の話も、経歴の話も、事業の話もさせない。
 * ここにいるのは、本筋とまったく関係なく暮らしていて、
 * どうでもいいことで少し抜けている人たちだけ。
 *
 * 意味を持たせないことが、この街に奥行きを出す。
 * 「今日もパンが帰ってこない」くらいの会話しか起きなくてよい。
 *
 * 事実（経歴・研究・実績）は planets.ts と profile.ts にだけ書く。
 */

/** 見た目の型 */
export type VillagerShape = "round" | "tall" | "blob";

/**
 * 住人ごとの振る舞い。
 * 話しかけなくても、見ているだけで何をしているか分かるようにする。
 */
export type VillagerBehaviour =
  | "idle" // その場でふわふわしている
  | "lag" // 反応が3秒遅れる（ラグ）
  | "drift" // ずっと流されている（ぷかり）
  | "stuck" // 床から足が離れない（マグ）
  | "petRock" // 隕石を散歩させている（メテオ）
  | "baker" // パンが周回している（パン）
  | "telescope" // 望遠鏡を逆から覗いている（テレス）
  | "door" // 壁の前で待っている（ハッチ）
  | "pockets" // ポケットから物が出てくる（ポッケ）
  | "nav" // ナビを持って迷っている（ミチ）
  | "solar" // 日陰で止まる（サン）
  | "gloves" // 手袋のまま食材を落とす（ミトン）
  | "litter" // ブラックホールに物を投げる（クロマル）
  // ── ここから、宇宙でしか起きない失敗 ──────────────
  | "orbit" // 帰ろうとして軌道に乗る（オービット）
  | "torque" // 工具ではなく自分が回る（モーメント）
  | "recoil" // 押した反動で自分が下がる（ベクトル）
  | "siren" // 真空に警報ベルを置いた（サイレン）
  | "tape" // 宇宙服がテープだらけ（ダスト）
  | "coriolis" // 投げたものが必ず曲がる（コリオリ）
  | "radiator" // 真空で熱が逃げず、ずっと暑い（ラジエータ）
  | "lightlag" // 光の遅れで20分に1往復（パラドクス）
  | "soup" // 浮いた汁を追いかけている（スープ）
  | "calendar"; // 一日90分で日付が数えられない（カウント）

export type Villager = {
  id: string;
  name: LocalizedText;
  position: Vec3;
  body: string;
  accent: string;
  shape: VillagerShape;
  behaviour: VillagerBehaviour;
  /** どこがポンコツなのかの説明。会話画面と住民図鑑に出る */
  description: LocalizedText;
  /** 返事が毎回遅れる（ラグ専用） */
  slowReply?: boolean;
  lines: LocalizedText[];
};

export const villagers: Villager[] = [
  {
    id: "rag",
    name: { ja: "ラグ", en: "Lag" },
    position: [24, 2, 30],
    body: "#93C5FD",
    accent: "#DBEAFE",
    shape: "round",
    behaviour: "lag",
    description: {
      ja: "返事が毎回3秒遅れる。通信環境は良好で、本人が単純に遅い。会話が一往復するたびに3秒ずつ積み上がるので、立ち話がなかなか終わらない。",
      en: "Answers three seconds late, every time. The connection is fine; he is simply slow. Three seconds accumulate per exchange, so a quick chat never is one.",
    },
    slowReply: true,
    lines: [
      { ja: "おはよう。", en: "Morning." },
      { ja: "……えっ、もう行くの？", en: "…Oh. You're going already?" },
      { ja: "いま、returnしようとしてた。", en: "I was just about to answer that." },
      { ja: "さっきの話だけど。", en: "About what you said earlier." },
      { ja: "うん。……うん。", en: "Yeah. …Yeah." },
    ],
  },
  {
    id: "mag",
    name: { ja: "マグ", en: "Mag" },
    position: [34, -6, 18],
    body: "#FB923C",
    accent: "#FFEDD5",
    shape: "tall",
    behaviour: "stuck",
    description: {
      ja: "磁力靴の設定を強くしすぎて、床から足が離れない。直すための設定パネルも床に落としてしまい、そのパネルにも手が届かない。今日で三日目。",
      en: "Turned the magnetic boots up too far and can no longer lift either foot. The settings panel that would fix it is also on the floor, also out of reach. Day three.",
    },
    lines: [
      {
        ja: "磁力靴、強くしすぎました。ぜんぜん足が上がりません。",
        en: "Turned the magnetic boots up too far. Feet won't leave the floor.",
      },
      {
        ja: "設定パネルで直せるんですけど、そのパネルも床に落としまして。",
        en: "The settings panel would fix it. I dropped the settings panel.",
      },
      { ja: "今日はここまでです。ここから動けないので。", en: "That's me done for today. Can't move, you see." },
      { ja: "景色は悪くないです。ずっと同じですけど。", en: "The view's not bad. It is always the same view." },
    ],
  },
  {
    id: "puka",
    name: { ja: "ぷかり", en: "Puka" },
    position: [12, 10, 40],
    body: "#F9A8D4",
    accent: "#FCE7F3",
    shape: "blob",
    behaviour: "drift",
    description: {
      ja: "磁力靴を履き忘れて、いつもゆっくり流されている。壁にぶつかっても「今日はこっちだったか」で済ませる。止まりかたは、まだ分かっていない。",
      en: "Forgot the magnetic boots and has been drifting ever since. Bumps into a wall, decides it is simply the way today, and carries on. Still has not worked out how to stop.",
    },
    lines: [
      { ja: "今日はこっちだったか。", en: "Ah. This way today, then." },
      { ja: "……あ、どうも。", en: "…Oh. Hello." },
      { ja: "靴、履くの忘れました。三日目です。", en: "Forgot the boots. Third day now." },
      { ja: "止まりかたは、まだ分かっていません。", en: "Still haven't worked out how to stop." },
    ],
  },
  {
    id: "pocke",
    name: { ja: "ポッケ", en: "Pocke" },
    position: [40, 4, 34],
    body: "#A78BFA",
    accent: "#EDE9FE",
    shape: "round",
    behaviour: "pockets",
    description: {
      ja: "宇宙服のポケットに何でも入れる。鍵を探すと、石・スプーン・小型衛星・昨日のパン・知らない人の靴が順に出てくる。鍵だけは最後まで出ない。",
      en: "Puts everything in the suit pockets. Searching for the key produces a rock, a spoon, a small satellite, yesterday's bread and somebody else's shoe. Never the key.",
    },
    lines: [
      { ja: "鍵を探しています。……石が出ました。", en: "Looking for my key. …Got a rock." },
      { ja: "スプーン。これじゃない。", en: "A spoon. Not it." },
      { ja: "小型衛星。なんで入ってたんだろう。", en: "A small satellite. No idea how." },
      { ja: "昨日のパン。まだやわらかい。", en: "Yesterday's bread. Still soft." },
      { ja: "知らない人の靴。……これは返さないと。", en: "Someone else's shoe. …I should return this." },
      { ja: "鍵は、たぶん明日出ます。", en: "The key'll turn up tomorrow, probably." },
    ],
  },
  {
    id: "meteo",
    name: { ja: "メテオ", en: "Meteo" },
    position: [-16, -4, 34],
    body: "#86EFAC",
    accent: "#DCFCE7",
    shape: "round",
    behaviour: "petRock",
    description: {
      ja: "小さな隕石をペットだと思っていて、紐をつけて毎日散歩に連れ出す。隕石なので一切動かない。本人は「今日は機嫌がいいみたい」と言っている。",
      en: "Believes a small meteorite is a pet and takes it for a daily walk on a lead. Being a meteorite, it does not move. He reports that it seems to be in a good mood.",
    },
    lines: [
      { ja: "今日は機嫌がいいみたい。", en: "In a good mood today, I think." },
      { ja: "昨日より少し重いんだ。育ってる。", en: "Bit heavier than yesterday. Growing." },
      { ja: "散歩の時間なんです。もうすぐ動きます。", en: "It's walk time. Should get going any moment." },
      { ja: "名前？　まだ決めてません。", en: "A name? Haven't decided yet." },
    ],
  },
  {
    id: "michi",
    name: { ja: "ミチ", en: "Michi" },
    position: [50, 8, 6],
    body: "#FCD34D",
    accent: "#FEF9C3",
    shape: "tall",
    behaviour: "nav",
    description: {
      ja: "最新型の高性能ナビを持っているのに、自宅へ帰れない。家は一部屋しかないが、その一部屋の中でも「ここ、キッチン方面で合ってる？」と聞いてくる。",
      en: "Owns the latest high-spec navigation unit and cannot find her way home. The house has one room. Inside that room she will ask whether this is the way to the kitchen.",
    },
    lines: [
      { ja: "ここ、キッチン方面で合ってる？", en: "Is this the way to the kitchen?" },
      { ja: "この家、一部屋しかないんですけどね。", en: "My house has one room. Just the one." },
      { ja: "ナビは最新型です。性能はいいはずなんです。", en: "The nav is the latest model. It should be excellent." },
      { ja: "いま、自宅から12メートル地点だそうです。", en: "It says I'm twelve metres from home." },
    ],
  },
  {
    id: "pan",
    name: { ja: "パン", en: "Pan" },
    position: [28, -14, 44],
    body: "#FDBA74",
    accent: "#FFEDD5",
    shape: "blob",
    behaviour: "baker",
    description: {
      ja: "無重力のパン屋。焼いたパンを毎回空中に逃がす。街の上空を、以前焼いたパンが衛星として周回している。本人は逃げたのではなく「熟成中」だと言い張る。",
      en: "Runs a bakery in zero gravity and loses every loaf to the air. Previous batches now orbit the town. He maintains that they did not escape; they are maturing.",
    },
    lines: [
      { ja: "今日もパンが帰ってきません。", en: "The bread hasn't come back today either." },
      { ja: "あれは逃げたんじゃなくて、熟成中です。", en: "It didn't escape. It's maturing." },
      { ja: "一周してくるまで、あと二日くらいかな。", en: "About two more days for it to come round." },
      { ja: "焼きたては、いちばん軽いので。", en: "Fresh out of the oven is when they're lightest." },
    ],
  },
  {
    id: "teles",
    name: { ja: "テレス", en: "Teles" },
    position: [-26, 14, 20],
    body: "#67E8F9",
    accent: "#CFFAFE",
    shape: "tall",
    behaviour: "telescope",
    description: {
      ja: "天文学者。望遠鏡をいつも逆から覗いている。「今日も地球が小さい」「ずいぶん遠ざかったなあ」と毎日記録をつけている。誰も指摘しないのが、この街の日常。",
      en: "An astronomer who always looks through the wrong end of the telescope. Logs daily that Earth is small again, and receding. Nobody has mentioned it, which is normal here.",
    },
    lines: [
      { ja: "今日も地球が小さい。", en: "Earth's small again today." },
      { ja: "ずいぶん遠ざかったなあ。", en: "It really has moved a long way off." },
      { ja: "この望遠鏡、性能がいいんですよ。", en: "This telescope is a very good one." },
      { ja: "毎日記録をつけています。小さくなる一方です。", en: "I log it daily. It only gets smaller." },
    ],
  },
  {
    id: "sun",
    name: { ja: "サン", en: "Sun" },
    position: [44, -2, 46],
    body: "#FACC15",
    accent: "#FEF3C7",
    shape: "round",
    behaviour: "solar",
    description: {
      ja: "太陽光で動く。昼間は異常に元気だが、日陰に入った瞬間に停止する。ベンチの木陰で止まっていることが多く、夜になると住民が家まで運んでいる。",
      en: "Solar powered. Wildly energetic in daylight, and stops the instant she enters shade. Usually found halted under a bench; at night the neighbours carry her home.",
    },
    lines: [
      { ja: "調子いいです！　今日は最高です！", en: "Feeling great! Today is excellent!" },
      { ja: "……", en: "…" },
      { ja: "あっ、戻りました。いまどこまで話しました？", en: "Oh — I'm back. Where were we?" },
      { ja: "夜はだいたい誰かに運ばれています。", en: "At night somebody usually carries me home." },
    ],
  },
  {
    id: "mitten",
    name: { ja: "ミトン", en: "Mitten" },
    position: [18, -10, 22],
    body: "#F472B6",
    accent: "#FBCFE8",
    shape: "blob",
    behaviour: "gloves",
    description: {
      ja: "料理人。宇宙服の手袋を絶対に脱がない。細かい作業ができないので毎日食材を落としているが、本人は「衛生管理は完璧」と満足している。",
      en: "A cook who will not remove the suit gloves under any circumstances. Fine work is therefore impossible and ingredients are dropped daily. Hygiene, he notes, is flawless.",
    },
    lines: [
      { ja: "衛生管理は完璧です。", en: "Hygiene here is flawless." },
      { ja: "……あ。落としました。", en: "…Ah. Dropped it." },
      { ja: "手袋は絶対に脱ぎません。それが方針です。", en: "The gloves never come off. That's the policy." },
      { ja: "細かい作業は、少し苦手です。", en: "Fine work is not my strongest area." },
    ],
  },
  {
    id: "hatch",
    name: { ja: "ハッチ", en: "Hatch" },
    position: [36, 12, 24],
    body: "#CBD5E1",
    accent: "#F1F5F9",
    shape: "tall",
    behaviour: "door",
    description: {
      ja: "自動ドアの前で、開くまでずっと待っている。実際には隣が入口で、本人が立っているのはただの壁。翌日も、その次の日も同じ場所にいる。",
      en: "Waits in front of an automatic door until it opens. The entrance is the next one along; this is a wall. He is in the same place the following day.",
    },
    lines: [
      { ja: "自動ドアが開くのを待っています。", en: "Waiting for the automatic door." },
      { ja: "今日は少し遅いですね。", en: "It's a bit slow today." },
      { ja: "昨日も待ちました。明日も待ちます。", en: "Waited yesterday. Will wait tomorrow." },
      { ja: "急いでないので、大丈夫です。", en: "I'm not in a hurry. It's fine." },
    ],
  },
  {
    id: "kuromaru",
    name: { ja: "クロマル", en: "Kuromaru" },
    position: [-104, -40, -112],
    body: "#A78BFA",
    accent: "#DDD6FE",
    shape: "round",
    behaviour: "litter",
    description: {
      ja: "ブラックホールをゴミ箱だと思っている。バナナの皮や空き缶を投げ込んでいるが、ときどき「あれ、財布もない」と首をかしげている。回収はできない。",
      en: "Is under the impression that the black hole is a bin. Banana skins and empty cans go in nicely. Occasionally wonders aloud where the wallet went. Nothing comes back.",
    },
    lines: [
      { ja: "ここ、よく入るんですよ。ゴミ箱として優秀です。", en: "Things go in beautifully here. Excellent bin." },
      { ja: "バナナの皮、空き缶……順調です。", en: "Banana skins, empty cans… going well." },
      { ja: "あれ、財布もない。", en: "Hm. My wallet's gone too." },
      { ja: "回収はできません。そういう仕様みたいです。", en: "No retrieving anything. Seems to be by design." },
    ],
  },
  // ── 宇宙でしか起きない失敗の人たち ──────────────────
  {
    id: "orbit",
    name: { ja: "オービット", en: "Orbit" },
    position: [-58, 6, 8],
    body: "#7DD3FC",
    accent: "#E0F2FE",
    shape: "round",
    behaviour: "orbit",
    description: {
      ja: "家に帰ろうとして、毎回そのまま軌道に乗ってしまう。90分後に同じ場所へ戻ってくるので、本人は「近道を探している」と言っている。玄関の前を通過した回数は数えていない。",
      en: "Sets off home and enters orbit instead, every time. Comes back past the same spot ninety minutes later. Describes this as looking for a shortcut. Has not counted the passes.",
    },
    lines: [
      { ja: "あ、また家の前を通りました。", en: "Ah. Passed the house again." },
      { ja: "止まりたいんですけど、止まる向きが分からなくて。", en: "I'd like to stop. I don't know which way stopping is." },
      { ja: "90分後にまた来ます。そのとき話しましょう。", en: "I'll be back round in ninety minutes. Let's talk then." },
      { ja: "景色はいいですよ。毎回同じですけど。", en: "Nice view. Same one each time." },
    ],
  },
  {
    id: "moment",
    name: { ja: "モーメント", en: "Moment" },
    position: [-44, -12, 30],
    body: "#FDBA74",
    accent: "#FFEDD5",
    shape: "tall",
    behaviour: "torque",
    description: {
      ja: "整備士。工具でネジを回すと、固定されていないので自分の体のほうが回る。作業台に足をかければ済む話だが、その作業台も浮いている。ネジは一本も締まっていない。",
      en: "A mechanic. Turning a screw turns him instead, since nothing is anchored. Bracing against the bench would solve it, but the bench is floating too. No screw has yet been tightened.",
    },
    lines: [
      { ja: "回ってるのは、たぶんネジのほうじゃないです。", en: "I don't think it's the screw that's turning." },
      { ja: "作用があれば反作用があるので、しかたないです。", en: "Every action, and so on. Can't be helped." },
      { ja: "……あと3回転で、たぶん一周します。", en: "…Three more turns and I'll have gone all the way round." },
      { ja: "工具はいいものを使ってるんですよ。", en: "The tools are good tools, mind." },
    ],
  },
  {
    id: "vector",
    name: { ja: "ベクトル", en: "Vector" },
    position: [-30, 22, -6],
    body: "#C4B5FD",
    accent: "#EDE9FE",
    shape: "round",
    behaviour: "recoil",
    description: {
      ja: "何かを押すと自分も同じだけ後ろへ下がることを、毎回忘れている。ドアを押すたび部屋の反対側まで飛び、戻ってきてまた押す。ドアは一度も開いていない。",
      en: "Forgets, each time, that pushing something pushes him equally the other way. Every attempt at the door sends him across the room. He returns and tries again. The door has never opened.",
    },
    lines: [
      { ja: "……あ、また下がった。", en: "…And back I go." },
      { ja: "次はうまくいく気がします。", en: "I have a feeling about this next one." },
      { ja: "壁があれば、押せるんですけどね。", en: "If there were a wall behind me I'd be fine." },
      { ja: "力は足りてるんです。向きの問題で。", en: "The force is there. It's a direction problem." },
    ],
  },
  {
    id: "siren",
    name: { ja: "サイレン", en: "Siren" },
    position: [-12, 26, 48],
    body: "#FB7185",
    accent: "#FFE4E6",
    shape: "tall",
    behaviour: "siren",
    description: {
      ja: "街の外壁に、大きな警報ベルを取り付けた。真空では音が伝わらないので、誰にも聞こえていない。ベルは今日も元気に鳴っている（振動しているだけ）。",
      en: "Fitted a large alarm bell to the outer wall. Sound does not travel in vacuum, so nobody has ever heard it. It is ringing enthusiastically today as well. Vibrating, at any rate.",
    },
    lines: [
      { ja: "よく鳴ってるでしょう。自慢のベルです。", en: "Ringing beautifully, isn't it. I'm proud of that bell." },
      { ja: "苦情が一件も来ないんですよ。いい街です。", en: "Not one complaint in all this time. Lovely neighbourhood." },
      { ja: "夜もずっと鳴らしています。大丈夫です。", en: "I leave it on overnight too. It's fine." },
      { ja: "……聞こえてます？", en: "…You can hear it, right?" },
    ],
  },
  {
    id: "dust",
    name: { ja: "ダスト", en: "Dust" },
    position: [58, 20, 30],
    body: "#A8A29E",
    accent: "#E7E5E4",
    shape: "blob",
    behaviour: "tape",
    description: {
      ja: "微小隕石で宇宙服に穴が開くたび、テープで塞いでいる。すでに面積の大半がテープで、どこが元の生地なのか本人にも分からない。買い替える気はない。",
      en: "Patches the suit with tape each time a micrometeorite goes through it. Most of the surface area is now tape; even he is unsure where the original fabric is. Replacing it is not under consideration.",
    },
    lines: [
      { ja: "また一個開きました。小さいので平気です。", en: "Another one through. Small. It's fine." },
      { ja: "テープはよく効きます。信頼しています。", en: "Tape works. I trust tape." },
      { ja: "この服、もう軽いんですよ。中身が減ったので。", en: "The suit's lighter now, actually. Less of it left." },
      { ja: "買い替えると、思い出がなくなるので。", en: "A new one wouldn't have the history." },
    ],
  },
  {
    id: "coriolis",
    name: { ja: "コリオリ", en: "Coriolis" },
    position: [22, 34, -12],
    body: "#86EFAC",
    accent: "#DCFCE7",
    shape: "round",
    behaviour: "coriolis",
    description: {
      ja: "回転している居住区でボール遊びをしている。まっすぐ投げても必ず横に曲がるが、投げ方が悪いのだと思って毎日練習している。上達の見込みはない。",
      en: "Plays catch inside a rotating habitat. Every throw curves sideways. Believes this is a flaw in her throwing action and practises daily. Improvement is not physically available.",
    },
    lines: [
      { ja: "今日はいけそうな気がします。", en: "Today feels like the day." },
      { ja: "……また曲がった。", en: "…Curved again." },
      { ja: "手首だと思うんですよね。原因は。", en: "It's the wrist, I think. That's the issue." },
      { ja: "受け取ってくれる人がいれば、練習になるんですけど。", en: "Would help to have someone to catch it." },
    ],
  },
  {
    id: "radiator",
    name: { ja: "ラジエータ", en: "Radiator" },
    position: [66, -22, -2],
    body: "#F87171",
    accent: "#FEE2E2",
    shape: "blob",
    behaviour: "radiator",
    description: {
      ja: "宇宙は寒いと聞いて、上着を何枚も着込んでいる。真空では熱がほとんど逃げないので、ずっと暑い。暑い理由は着すぎだと気づいていない。",
      en: "Heard that space is cold and put on several coats. Heat barely leaves anything in a vacuum, so he is permanently too warm. Has not connected the two facts.",
    },
    lines: [
      { ja: "外は寒いって聞いたんですけどね。", en: "I was told it was cold out here." },
      { ja: "暑いです。この星、変ですよ。", en: "It's hot. Something's wrong with this place." },
      { ja: "上着ですか。5枚です。念のため。", en: "Coats? Five. Just to be safe." },
      { ja: "脱ぐと寒いかもしれないので、脱ぎません。", en: "Taking one off might make me cold, so I won't." },
    ],
  },
  {
    id: "paradox",
    name: { ja: "パラドクス", en: "Paradox" },
    position: [-72, 30, -48],
    body: "#A78BFA",
    accent: "#EDE9FE",
    shape: "tall",
    behaviour: "lightlag",
    description: {
      ja: "遠くにいる友人と通信している。光の速さの都合で、一往復に20分かかる。20分待って返ってきた返事が「えっ、なに？」だった日は、その日はもう終わる。",
      en: "Keeps in touch with a friend a long way off. Light being what it is, one exchange takes twenty minutes. On the day the twenty-minute reply came back as \"sorry, what?\", that was the day gone.",
    },
    lines: [
      { ja: "いま、返事を待っているところです。", en: "Waiting on a reply just now." },
      { ja: "さっき送った話、まだ向こうに着いてません。", en: "What I sent hasn't reached them yet." },
      { ja: "20分後に、たぶん「うん」って返ってきます。", en: "In twenty minutes I'll probably get a yes." },
      { ja: "急ぐ話はしないようにしています。", en: "I've learned not to raise urgent things." },
    ],
  },
  {
    id: "soup",
    name: { ja: "スープ", en: "Soup" },
    position: [8, -26, 12],
    body: "#FCD34D",
    accent: "#FEF9C3",
    shape: "blob",
    behaviour: "soup",
    description: {
      ja: "ヘルメットをかぶったままスープを飲もうとして、中で大変なことになった経験がある。以来、外で飲むようにしたが、今度はスープが球になって逃げていく。追いかけている。",
      en: "Once tried to drink soup with the helmet on, with results. Now drinks outside instead, where the soup forms a sphere and leaves. Currently in pursuit.",
    },
    lines: [
      { ja: "逃げました。まだ温かいのに。", en: "It's got away. And it was still warm." },
      { ja: "丸くなるんですよ、これが。きれいですけどね。", en: "It goes round, you see. Very pretty. Not helpful." },
      { ja: "ヘルメットの中で飲むのは、一度でやめました。", en: "I only tried drinking it inside the helmet once." },
      { ja: "スプーンは、いま意味がないです。", en: "The spoon isn't doing anything out here." },
    ],
  },
  {
    id: "count",
    name: { ja: "カウント", en: "Count" },
    position: [46, 26, -34],
    body: "#5EEAD4",
    accent: "#CCFBF1",
    shape: "round",
    behaviour: "calendar",
    description: {
      ja: "この街では日の出が90分ごとに来るので、日付の数え方が分からなくなっている。カレンダーを一日に16回めくっており、誕生日は年に数百回来る。毎回きちんと祝っている。",
      en: "Sunrise here comes every ninety minutes, which has undone her grip on what a day is. She turns the calendar sixteen times a day, so her birthday arrives several hundred times a year. She celebrates each one properly.",
    },
    lines: [
      { ja: "今日、何回目の今日か分からなくなりました。", en: "I've lost track of which today this is." },
      { ja: "さっきも朝でしたよね。さっきも。", en: "It was morning a moment ago. And before that." },
      { ja: "誕生日です。今年に入って214回目です。", en: "It's my birthday. Two hundred and fourteenth this year." },
      { ja: "おめでとうは、何回言ってもいいそうです。", en: "Apparently you're allowed to say it as often as you like." },
    ],
  },
];
export const villagersById: Record<string, Villager> = villagers.reduce(
  (acc, villager) => {
    acc[villager.id] = villager;
    return acc;
  },
  {} as Record<string, Villager>,
);

/** ラグの返事が遅れる時間（ミリ秒）。通信のせいではなく、本人が遅い */
export const SLOW_REPLY_MS = 3000;
