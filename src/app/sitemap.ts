import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/socials";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteUrl}/profile`,
      lastModified,
      changeFrequency: "monthly",
      // 要件 §11.4: /profile を検索エンジン向けの主要コンテンツページにする
      priority: 0.9,
    },
  ];
}
