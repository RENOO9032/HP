# Rentaro Hayashi Personal Website
## 宇宙旅行型パーソナルサイト 要件定義書 v0.1

- 作成日: 2026-08-25
- 想定実装者: Claude Code
- サイト仮称: `RENTARO / UNIVERSE`
- 想定ドメイン: `rentarohayashi.com` または `rentaro.space`
- ステータス: MVP要件

---

## 1. プロジェクト概要

Rentaro Hayashiの経歴、研究テーマ、起業ビジョンを、通常の縦スクロール型プロフィールではなく、宇宙船で複数の惑星を旅する体験として表現する。

各惑星は、Rentaro Hayashiを構成する一つのテーマを表す。訪問者は宇宙空間から惑星を選び、短い移動演出の後、その惑星を周回しながら対応するプロフィールを読む。

単なる「派手な3Dサイト」ではなく、次の一続きの物語を体験させる。

> 佐賀で生まれ、医学を学び、骨折という個人的な問いに出会い、量子センシングという観測手段を知り、創薬インフラという事業へ向かう。

---

## 2. サイトの目的

### 2.1 主目的

1. Rentaro Hayashiが何者で、何に取り組み、どの未来を目指しているかを3分以内で理解してもらう。
2. 研究者、大学教員、投資家、製薬企業、共同創業候補に強く記憶されるデジタル名刺を作る。
3. 医学、量子センシング、骨研究、起業が別々の活動ではなく、一つの物語であると伝える。

### 2.2 副目的

- 面談前後に共有できる公式プロフィールURLにする。
- 研究資料、発表、記事、プロジェクトを将来追加できる母艦にする。
- 日本語圏だけでなく、海外の研究者・投資家にも共有できる構造にする。

### 2.3 成功指標

- 初見ユーザーが30秒以内に「医学 × 量子センシング × 起業」の人物だと理解できる。
- 主要プロフィールには最大2操作で到達できる。
- 3Dをスキップしても、全情報を通常のWebページとして読める。
- URLを受け取った相手がスマートフォンでも離脱せず閲覧できる。

---

## 3. ターゲットユーザー

| 優先度 | ユーザー | 知りたいこと |
|---|---|---|
| 1 | 大学教員・研究者 | 研究背景、問い、計測技術、研究計画 |
| 1 | VC・投資家 | なぜ本人が取り組むのか、事業の方向性、長期ビジョン |
| 1 | 製薬・創薬企業 | 提供できる技術価値、共同研究・PoCの可能性 |
| 2 | 共同創業者・採用候補 | 人物像、原体験、目指す組織、現在のテーマ |
| 2 | メディア・一般閲覧者 | 経歴、ストーリー、連絡方法 |

---

## 4. ブランドコンセプト

### 4.1 コアメッセージ

**Exploring the unseen frontier of life.**

日本語補助コピー:

**生命の見えない変化を捉え、創薬の未来を前に進める。**

### 4.2 表示する肩書き

現時点では確定していない所属・学位を断定しない。トップでは肩書きよりも領域を表示する。

推奨表記:

> RENTARO HAYASHI  
> Medicine × Quantum Sensing × Entrepreneurship

サブコピー案:

> A medical student and founder exploring new ways to observe life and accelerate drug discovery.

日本語:

> 医学を学びながら、生命を観測する新しい技術と、創薬を加速する事業を構想しています。

### 4.3 トーン

- 科学的
- 壮大だが誇張しすぎない
- 映画的だが子ども向けゲームにはしない
- 高級感と静けさがある
- 「完成した権威」ではなく「大きな問いを追う探究者」を表現する

### 4.4 カラーパレット

| 用途 | 色 | HEX |
|---|---|---|
| 宇宙背景 | Deep Space | `#030712` |
| 基本文字 | Starlight | `#F8FAFC` |
| 補助文字 | Lunar Gray | `#94A3B8` |
| 量子 | Quantum Cyan | `#22D3EE` |
| 医学 | Bio Red | `#FB7185` |
| 骨 | Bone Ivory | `#F5F0E6` |
| 起業 | Solar Gold | `#FBBF24` |
| 未来 | Cosmic Violet | `#8B5CF6` |

### 4.5 タイポグラフィ

- 英数字見出し: Space Grotesk
- 日本語本文: Noto Sans JP
- 研究引用や補助情報: Noto Serif JPまたは可読性の高いセリフ体
- フォントはWebフォントを自己ホストまたはNext.jsのフォント最適化で配信する

---

## 5. 体験全体の構成

### 5.1 ユーザーフロー

```mermaid
flowchart TD
    A["宇宙空間で起動"] --> B{"閲覧方法"}
    B -->|Launch Journey| C["星系マップ"]
    B -->|Quick Profile| H["通常プロフィール"]
    C --> D["惑星を選択"]
    D --> E["1.5〜2.5秒の移動"]
    E --> F["惑星を周回して紹介を見る"]
    F --> G{"次の行動"}
    G -->|次の惑星| D
    G -->|星系マップ| C
    G -->|全体を読む| H
```

### 5.2 重要な体験方針

- MVPでは完全な自由操縦にしない。
- ユーザーが惑星を選ぶと、宇宙船とカメラが自動航行する「オートパイロット方式」にする。
- 自由操縦による迷子、酔い、スマホ操作の難しさを避ける。
- 惑星付近ではドラッグで視点を少し回せる。
- 全画面3Dの上に、読みやすいHTMLの情報パネルを重ねる。
- 3Dオブジェクト内に長文を直接描画しない。

---

## 6. 惑星とストーリー

ストーリーは「経歴の羅列」ではなく、現在の研究・事業に至る因果関係で並べる。

### Planet 01: ORIGIN — 佐賀と原点

**役割:** 人物の背景を伝える入口。

**ビジュアル:** 青と緑の地球型惑星。夜側に佐賀を示す小さな光。周囲にサッカーボールを抽象化した衛星。

**掲載候補:**

- 佐賀県出身
- 佐賀北高校
- サガン鳥栖アカデミーでのサッカー経験
- 佐賀大学医学部医学科で医学を学ぶ
- 地域、スポーツ、医療が現在の価値観につながっていること

**短いメッセージ案:**

> My journey began in Saga — through football, medicine, and a desire to build something that changes the future.

### Planet 02: MEDICINE — 医学

**役割:** 医学的バックグラウンドと臨床への視点を伝える。

**ビジュアル:** 赤い脈動を持つ惑星。表面に血流や神経回路を抽象化した発光ライン。

**掲載候補:**

- 佐賀大学医学部医学科
- 医学部6年、卒業予定時期は公開時に更新
- 救急医療への関心
- 臨床上の問題を、研究・技術・事業へ接続したいという姿勢
- 学園祭での救急対応体制づくり等は、公開可否を確認して掲載

**短いメッセージ案:**

> Medicine taught me that the most important problems are often the ones we cannot yet see early enough.

### Planet 03: FRACTURE — 個人的な問い

**役割:** なぜ骨・疲労骨折を研究したいのかを感情的に理解してもらう。

**ビジュアル:** Bone Ivoryの多孔質惑星。表面の一部に亀裂があり、内部で骨吸収と骨形成を表す粒子が動く。

**掲載候補:**

- 第5中足骨疲労骨折の個人的経験
- 骨は静的な構造物ではなく、破骨細胞と骨芽細胞の収支で常に変化すること
- DXAや既存マーカーでは、局所・リアルタイムの変化を捉えにくいという問題意識
- 家族の経験を掲載する場合は、本人以外のプライバシーに配慮して表現を一般化する

**短いメッセージ案:**

> A fracture became a question: can we observe bone failure before it becomes visible?

### Planet 04: QUANTUM — 見えない変化を観測する

**役割:** 研究テーマと技術的独自性を伝える中心惑星。

**ビジュアル:** 半透明の結晶惑星。表面にダイヤモンド格子、NV中心、スピン状態を抽象化したシアンの光。周囲にROS粒子。

**掲載候補:**

- 蛍光ナノダイヤモンド（FND）とNV中心
- T1リラクソメトリ
- 破骨細胞内ROS動態のリアルタイム計測
- RANKL誘導、TRAF6–Rac1–NOX、NFATc1という研究背景
- 分化抑制薬と成熟機能阻害薬の薬効機序を動態から弁別する構想
- 現在は研究計画・研究関心であることを正確に表現し、未取得データを成果として見せない

**短いメッセージ案:**

> Quantum sensing may let us observe the invisible dynamics of living cells — in real time.

**インタラクション案:**

- 「Observe」ボタンを押すと、惑星表面のROS粒子が可視化される。
- T1が短くなる様子を、厳密な計測グラフではなく概念アニメーションで示す。
- 概念図には必ず `Conceptual visualization` と表示し、実測値と誤認させない。

### Planet 05: VENTURE — 創薬インフラ

**役割:** 技術を論文で終わらせず、事業として広げる意志を伝える。

**ビジュアル:** 金色のリングを持つ惑星。リング上を候補化合物、細胞評価、PoC、臨床候補が流れる。

**掲載候補:**

- 創薬の前臨床評価を速く、質の高いものにする構想
- 初期テーマ: 量子センシングを使った薬効評価・CRO型サービス
- 将来: AI創薬、候補探索、薬効評価、治験支援をつなぐ創薬インフラ
- 製薬企業との共同研究・有償PoCへの関心
- 教育事業の経営経験は、公開可能な範囲で小型衛星 `FOUNDER LOG` に掲載

**短いメッセージ案:**

> The goal is not only to make a discovery, but to build infrastructure that helps many discoveries reach patients faster.

### Planet 06: HORIZON — 未来と連絡先

**役割:** 長期ビジョンを示し、訪問者を具体的な接点へ導く。

**ビジュアル:** 紫の光を放つ遠方の惑星。背景にまだ名前のない星系と、2049を示す小さな座標。

**掲載候補:**

- 世界規模の創薬インフラを作るという長期ビジョン
- 現在探している協力: 研究、共同実験、技術顧問、製薬PoC、起業・資金調達
- Email
- LinkedIn
- X
- Research profileまたはGoogle Scholarは開設後に追加

**CTA:**

- `Start a Conversation`
- `Discuss Research`
- `Explore a Venture`

**短いメッセージ案:**

> I am looking for people who want to explore this frontier together.

---

## 7. 画面要件

### 7.1 オープニング画面

表示要素:

- `RENTARO HAYASHI`
- `Medicine × Quantum Sensing × Entrepreneurship`
- 10秒以内で読める紹介文
- `LAUNCH JOURNEY` ボタン
- `QUICK PROFILE` ボタン
- `JP / EN` 切り替え
- 音声は初期状態OFF

演出:

- 背景にゆっくり流れる星
- 画面中央に小型宇宙船または探査機
- 初回ロード完了後に1秒程度でタイトルを表示
- 長いロゴムービーや強制スキップ待ちは禁止

### 7.2 星系マップ

- 6惑星を一画面で俯瞰できる。
- 各惑星には番号、英語名、日本語テーマを表示する。
- ホバーまたはタップで惑星が発光し、1行説明を出す。
- 訪問済み惑星には小さなチェックまたは航路を表示する。
- 推奨順は示すが、好きな惑星へ直接移動できる。

### 7.3 惑星詳細

- 画面の約60%を3D惑星、約40%を情報パネルに使用する。
- スマートフォンでは3Dを上部40%、本文を下部60%にする。
- 本文は見出し、短い要約、詳細、関連リンクで構成する。
- `NEXT PLANET`、`STAR MAP`、`QUICK PROFILE`を常時利用できる。
- 情報パネルを開いている間も惑星は低速で回転する。

### 7.4 Quick Profile

3Dを使わない通常のHTMLプロフィールページを必ず用意する。

掲載順:

1. 一文プロフィール
2. About
3. Medicine
4. Research Question
5. Quantum Sensing Project
6. Venture Vision
7. Timeline
8. Contact

用途:

- 低性能端末
- WebGL非対応環境
- 検索エンジン
- スクリーンリーダー
- 急いで情報だけ確認したい相手

---

## 8. 機能要件

| ID | 機能 | 優先度 | 受入条件 |
|---|---|---|---|
| FR-01 | オープニング | Must | 3秒以内に名前と2つの閲覧ボタンが操作可能 |
| FR-02 | 星系マップ | Must | 全惑星の名称とテーマがPC・スマホで判別可能 |
| FR-03 | 惑星選択 | Must | クリック、タップ、キーボードで選択可能 |
| FR-04 | 自動航行 | Must | 1.5〜2.5秒で遷移し、途中でスキップ可能 |
| FR-05 | 惑星詳細 | Must | 各惑星の本文がHTMLとして読める |
| FR-06 | 進行状況 | Should | 訪問済み惑星と現在地が分かる |
| FR-07 | Quick Profile | Must | 3Dなしで全プロフィールを閲覧可能 |
| FR-08 | JP/EN | Should | URLまたは設定で言語を維持する |
| FR-09 | Deep Link | Must | 各惑星を直接共有できるURLまたはハッシュを持つ |
| FR-10 | Reduced Motion | Must | OS設定に応じ、ワープや回転を大幅に減らす |
| FR-11 | WebGL Fallback | Must | 非対応時に自動でQuick Profileへ案内する |
| FR-12 | Contact | Must | メールまたは外部プロフィールへ到達できる |
| FR-13 | 音声 | Could | ユーザー操作後のみ再生。初期状態はOFF |
| FR-14 | Easter Egg | Could | 宇宙船や衛星を触ると短いFounder Logが出る |

---

## 9. コンテンツ管理要件

MVPではCMSを導入しない。プロフィール本文をコードから分離し、1ファイルで更新できるようにする。

推奨データ構造:

```ts
type PlanetId =
  | "origin"
  | "medicine"
  | "fracture"
  | "quantum"
  | "venture"
  | "horizon";

type LocalizedText = {
  ja: string;
  en: string;
};

type PlanetContent = {
  id: PlanetId;
  order: number;
  name: string;
  theme: LocalizedText;
  summary: LocalizedText;
  body: LocalizedText[];
  accentColor: string;
  links?: { label: LocalizedText; href: string }[];
};
```

ファイル例:

- `src/content/profile.ts`
- `src/content/planets.ts`
- `src/content/timeline.ts`
- `src/content/socials.ts`

公開前に確認が必要な情報:

- 卒業予定・進学予定の最新状況
- 所属研究室、指導教員名の掲載許可
- 未発表研究内容の公開範囲
- 医大塾の名称・実績・譲渡状況の公開範囲
- 家族の骨折経験の表現
- メールアドレスとSNSリンク
- 顔写真の使用

---

## 10. 技術要件

### 10.1 推奨技術構成

| 領域 | 技術 |
|---|---|
| フレームワーク | Next.js 最新安定版 / App Router / TypeScript |
| 3D | three.js + `@react-three/fiber` |
| 3D補助 | `@react-three/drei` |
| UI | React + Tailwind CSS |
| UIアニメーション | Motion（旧Framer Motion）またはCSS |
| 状態管理 | React ContextまたはZustand。MVPは最小限にする |
| コンテンツ | TypeScriptオブジェクトまたはMDX |
| 配信 | Vercelを第一候補 |
| 品質 | ESLint、TypeScript、Playwright |

採用理由:

- Next.js App RouterでSEO用HTMLページと3Dクライアント画面を共存させやすい。
- React Three FiberでThree.jsのシーンをReactコンポーネントとして管理できる。
- DreiのStars、Environment、Controls等を使い、独自実装を減らせる。

### 10.2 推奨ディレクトリ構成

```text
src/
  app/
    page.tsx
    profile/page.tsx
    layout.tsx
    globals.css
  components/
    experience/
      SpaceCanvas.tsx
      StarField.tsx
      Spacecraft.tsx
      SolarSystem.tsx
      TravelCamera.tsx
      planets/
    ui/
      IntroOverlay.tsx
      StarMap.tsx
      PlanetPanel.tsx
      NavigationHUD.tsx
      LanguageToggle.tsx
      WebGLFallback.tsx
  content/
    profile.ts
    planets.ts
    timeline.ts
    socials.ts
  hooks/
  lib/
  types/
public/
  models/
  textures/
  audio/
```

### 10.3 URL設計

- `/` — 宇宙旅行体験
- `/profile` — 3Dなしの全プロフィール
- `/#origin`
- `/#medicine`
- `/#fracture`
- `/#quantum`
- `/#venture`
- `/#horizon`

ハッシュ変更時はブラウザ履歴を更新し、戻る操作で一つ前の惑星に戻れるようにする。

---

## 11. 非機能要件

### 11.1 パフォーマンス

- HTMLのオープニングUIを先に表示し、3Dは遅延ロードする。
- 初期ロード対象の3Dアセット合計は原則10MB未満。
- 各glTFモデルは可能な限り2MB未満に圧縮する。
- テクスチャはWebP、AVIFまたはKTX2を使用する。
- 星や粒子は可能な限りInstancingを使用する。
- `devicePixelRatio`をPC最大1.5、スマホ最大1.25程度に制限する。
- 画面が非表示のときはレンダリングを停止する。
- 静止シーンではon-demand renderingを検討する。
- 目標FPS: 一般的なPCで50以上、近年のスマートフォンで30以上。

### 11.2 アクセシビリティ

- WCAG 2.2 AA相当のコントラストを目標にする。
- 全操作をキーボードでも行えるようにする。
- フォーカス位置を常に視認可能にする。
- Canvasだけに情報を閉じ込めない。
- すべてのプロフィール本文をHTMLで提供する。
- `prefers-reduced-motion`で移動、回転、パーティクルを削減する。
- 音声は自動再生しない。

### 11.3 モバイル

- 390×844pxを基準端末として設計する。
- タップ対象は44×44px以上。
- 横画面を要求しない。
- モバイルでは3D品質を自動的に下げる。
- 端末が熱くなり続けないよう、連続レンダリングを最小化する。

### 11.4 SEO・共有

- `Person`のJSON-LDを実装する。
- title、description、canonical、OG画像を設定する。
- `/profile`を検索エンジン向けの主要コンテンツページにする。
- sitemapとrobots.txtを生成する。
- SNS共有時は、宇宙空間と名前が一目で分かるOG画像を表示する。

### 11.5 プライバシー・セキュリティ

- 住所、電話番号、健康情報、家族の個人情報は掲載しない。
- 研究上の未公開データや共同研究先の情報は許可なく掲載しない。
- 問い合わせはMVPでは `mailto:` または外部フォームでよい。
- 独自フォームを作る場合はスパム対策、入力検証、レート制限を行う。
- APIキーをクライアントへ含めない。

---

## 12. 3D・アニメーション仕様

### 12.1 宇宙船

- 高級感のある小型探査機またはミニマルな宇宙船。
- キャラクター的・玩具的なデザインにはしない。
- 航行時に淡いシアンの軌跡を残す。
- ユーザーの視点は宇宙船の真後ろではなく、宇宙船と目的地を同時に見せる映画的な第三者視点。

### 12.2 惑星移動

1. 惑星を選択
2. UIを一時的に縮小
3. カメラが宇宙船へ寄る
4. 星が流れるワープ演出
5. 目的惑星が拡大
6. 惑星周回位置で停止
7. 情報パネルを表示

全体は1.5〜2.5秒。`Skip`操作を用意する。

### 12.3 カメラ酔い対策

- 急激なロール回転をしない。
- カメラ揺れは原則使用しない。
- FOVを急変させない。
- ワープ中のブラーは弱くする。
- Reduced Motionではクロスフェードのみとする。

### 12.4 サウンド

- MVPでは任意機能。
- 初期状態OFF。
- 再生ボタンを押した場合のみ環境音を開始。
- 短いUI音、低い宇宙船音、惑星ごとの微細な音色に限定。
- 音声なしでも完全に成立させる。

---

## 13. 実装フェーズ

### Phase 1: 2Dプロトタイプ

- オープニング
- 星系マップの静止画またはCSS表現
- 惑星6個の情報パネル
- Quick Profile
- 日本語コンテンツ

目的: 情報構造と文章が成立するか確認する。

### Phase 2: 3D MVP

- 星空
- 6惑星
- 宇宙船
- 惑星選択
- 自動航行
- 惑星詳細
- モバイル品質調整
- WebGLフォールバック

### Phase 3: 品質向上

- 英語版
- 惑星固有シェーダー
- QUANTUMのROS可視化
- VENTUREの創薬フロー
- OG画像
- E2Eテスト
- 実機パフォーマンス調整

### Phase 4: 将来拡張

- Founder Log衛星
- 研究論文・発表アーカイブ
- 現在取り組んでいることを示すNowページ
- CMS
- 自由操縦モード
- WebXR対応

---

## 14. MVPでは実装しないこと

- 広大なオープンワールド
- 複雑な宇宙船の物理演算
- 他ユーザーとのマルチプレイ
- ログイン・会員登録
- 暗号資産・NFT
- AIチャットボット
- 実データと誤認される科学シミュレーション
- 大容量の4K動画背景

これらはサイトの目的よりも開発コストと離脱率を上げるため、初期版から除外する。

---

## 15. テスト要件

### 対象環境

- Chrome 最新版
- Safari 最新版
- Edge 最新版
- iOS Safari
- Android Chrome

### 主要テスト

1. 初回表示で名前と閲覧ボタンが見える。
2. 6惑星すべてへ移動できる。
3. ブラウザの戻る・進むが機能する。
4. URLから特定惑星を直接開ける。
5. キーボードだけで全情報に到達できる。
6. Reduced Motionで激しい移動が発生しない。
7. WebGLを無効化してもプロフィールが読める。
8. 390px幅で文字やボタンが画面外へ出ない。
9. 音声が自動再生されない。
10. Lighthouseで重大なアクセシビリティエラーがない。

---

## 16. Definition of Done

以下をすべて満たしたときMVP完成とする。

- [ ] オープニングからJourneyとQuick Profileを選択できる
- [ ] 6惑星が固有の見た目を持つ
- [ ] 全惑星へ自動航行できる
- [ ] 全プロフィール情報がHTMLとして存在する
- [ ] スマートフォンで操作できる
- [ ] WebGLフォールバックが機能する
- [ ] Reduced Motionに対応する
- [ ] 日本語コンテンツが完成している
- [ ] 各惑星を直接共有できる
- [ ] メールまたはSNSから連絡できる
- [ ] 未確定の所属・成果を断定していない
- [ ] 本番ビルド、lint、型チェック、主要E2Eテストが通る

---

## 17. Claude Codeへ最初に渡す指示

以下をそのままClaude Codeの初回プロンプトとして使用できる。

```text
添付した「Rentaro Hayashi 宇宙旅行型パーソナルサイト要件定義書」を唯一の仕様書として、まずPhase 1とPhase 2のMVPを実装してください。

技術構成は、最新安定版のNext.js App Router、TypeScript、Tailwind CSS、three.js、@react-three/fiber、@react-three/dreiを使用してください。不要な依存関係は追加しないでください。

重要事項:
- 完全自由操縦ではなく、惑星選択後に自動航行する体験にする
- 3Dよりもプロフィールの可読性を優先する
- 3D Canvas内に本文を閉じ込めない
- /profileに3Dなしの完全なプロフィールを用意する
- モバイル、prefers-reduced-motion、WebGL非対応環境に対応する
- コンテンツはsrc/content以下へ分離する
- 未確定の経歴や研究成果を捏造しない。未確定箇所はTODOとして明示する
- 初期状態で音声を再生しない

作業順:
1. 要件を読み、実装計画とファイル構成を提示する
2. Next.jsプロジェクトをセットアップする
3. まず2Dの情報構造と/profileを完成させる
4. その後3D星系、惑星、自動航行を追加する
5. レスポンシブ、アクセシビリティ、フォールバックを実装する
6. lint、typecheck、build、主要テストを実行する
7. 未実装事項と次の改善案をREADMEに記録する

各フェーズの終了時に、変更ファイル、実装内容、テスト結果、残課題を簡潔に報告してください。
```

---

## 18. 実装時の参考公式ドキュメント

- Next.js App Router: https://nextjs.org/docs/app
- React Three Fiber: https://r3f.docs.pmnd.rs/
- React Three Fiber Performance: https://r3f.docs.pmnd.rs/advanced/scaling-performance
- Drei: https://drei.docs.pmnd.rs/
- three.js WebGLRenderer: https://threejs.org/docs/pages/WebGLRenderer.html

---

## 19. 次に確定すべき項目

1. サイト名を `RENTARO / UNIVERSE` にするか。
2. 顔写真を使うか、最後まで3Dと文字だけにするか。
3. 医大塾を実名で掲載するか。
4. 東科学大への進学計画をどの表現で掲載するか。
5. 公開するメールアドレスとSNS。
6. 日本語版と英語版を同時公開するか。
7. ドメインを `rentarohayashi.com`、`rentaro.space`、別案のどれにするか。

