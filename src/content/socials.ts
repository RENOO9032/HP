import type { SocialLink } from "@/types/content";

/**
 * 連絡先。要件定義書 §9「公開前に確認が必要な情報」の対象。
 *
 * ▼公開前に必ず確認・差し替えること
 * - contactEmail: 公開してよいアドレスかを本人に確認する。
 * - socials: href に URL を入れて published を true にするとリンクになる。
 *   published が false のあいだは「準備中」と表示され、リンクにはならない。
 *   purpose（そこで何を書くか）は URL が未確定でも先に書いてよい。
 * - siteUrl: 実際に使用するドメインへ差し替える（metadata / sitemap / OGP が参照する）。
 */
export const contactEmail = "carai@cocarai.com";

export const siteUrl = "https://rentarohayashi.com";

export const socials: SocialLink[] = [
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "",
    purpose: {
      ja: "経歴と、事業まわりの連絡はこちらが確実です。共同研究やPoCのご相談もここから。",
      en: "Career history, and the most reliable place for anything venture-related — joint research and PoC enquiries included.",
    },
    published: false,
  },
  {
    id: "x",
    label: "X",
    href: "",
    purpose: {
      ja: "読んだ論文や、量子センシングと創薬まわりで考えていることの断片を置く場所です。",
      en: "Papers I am reading, and fragments of what I am thinking about in quantum sensing and drug discovery.",
    },
    published: false,
  },
  {
    id: "scholar",
    label: "Google Scholar",
    href: "",
    purpose: {
      ja: "研究業績が出たときの一覧です。現在は研究計画の段階です。",
      en: "A list of research output once there is some. At present the work is still at the planning stage.",
    },
    published: false,
  },
];

export const publishedSocials = socials.filter(
  (social) => social.published && social.href.length > 0,
);
