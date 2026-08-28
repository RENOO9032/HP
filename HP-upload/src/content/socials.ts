import type { SocialLink } from "@/types/content";

/**
 * 連絡先。要件定義書 §9「公開前に確認が必要な情報」の対象。
 *
 * ▼公開前に必ず確認・差し替えること
 * - contactEmail: 公開してよいアドレスかを本人に確認する。
 * - socials: URL を入れたうえで published を true にすると UI に表示される。
 * - siteUrl: 実際に使用するドメインへ差し替える（metadata / sitemap / OGP が参照する）。
 */
export const contactEmail = "carai@cocarai.com";

export const siteUrl = "https://rentarohayashi.com";

export const socials: SocialLink[] = [
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "",
    published: false,
  },
  {
    id: "x",
    label: "X",
    href: "",
    published: false,
  },
  {
    id: "scholar",
    label: "Google Scholar",
    href: "",
    published: false,
  },
];

export const publishedSocials = socials.filter(
  (social) => social.published && social.href.length > 0,
);
