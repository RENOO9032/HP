import Link from "next/link";
import { ExperienceRoot } from "@/components/experience/ExperienceRoot";
import { planets } from "@/content/planets";
import { profile } from "@/content/profile";
import { isLocale } from "@/lib/i18n";
import type { Locale } from "@/types/content";

export default async function Home({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const langParam = Array.isArray(params.lang) ? params.lang[0] : params.lang;
  const locale: Locale = isLocale(langParam) ? langParam : "ja";

  return (
    <>
      {/* スクリーンリーダーとキーボード利用者のための先頭リンク */}
      <Link
        href="/profile"
        className="sr-only z-50 focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:rounded-full focus:bg-starlight focus:px-5 focus:py-3 focus:font-display focus:text-xs focus:tracking-[0.16em] focus:text-space"
      >
        Skip to full profile
      </Link>

      <main>
        <ExperienceRoot initialLocale={locale} />
      </main>

      {/* JavaScriptを実行しない環境でも、名前・要約・全文への導線を必ず残す */}
      <noscript>
        <div className="mx-auto max-w-2xl px-6 py-16">
          <h1 className="font-display text-3xl tracking-[0.06em]">
            {profile.name}
          </h1>
          <p className="mt-3 font-display text-sm tracking-[0.16em] text-lunar">
            {profile.tagline}
          </p>
          <p className="mt-6 text-sm leading-7 text-starlight/85">
            {profile.oneLine.ja}
          </p>
          <ul className="mt-6 space-y-2 text-sm text-lunar">
            {planets.map((planet) => (
              <li key={planet.id}>
                {String(planet.order).padStart(2, "0")} — {planet.name} /{" "}
                {planet.theme.ja}
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <a
              href="/profile"
              className="text-quantum underline underline-offset-4"
            >
              プロフィール全文を読む / Read the full profile
            </a>
          </p>
        </div>
      </noscript>
    </>
  );
}
