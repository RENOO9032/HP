import type { Metadata } from "next";
import Link from "next/link";
import { ContactActions } from "@/components/ui/ContactActions";
import { planets } from "@/content/planets";
import { profile, profileSections } from "@/content/profile";
import { timeline } from "@/content/timeline";
import { ui } from "@/content/ui";
import { isLocale, localeHref, t } from "@/lib/i18n";
import type { Locale } from "@/types/content";

export const metadata: Metadata = {
  title: "Profile",
  description: profile.metaDescription.ja,
  alternates: { canonical: "/profile" },
};

/**
 * 要件 §7.4 / FR-07: 3Dを使わない通常のHTMLプロフィール。
 * 低性能端末、WebGL非対応環境、検索エンジン、スクリーンリーダー、
 * 急いで情報だけ確認したい相手のための主要コンテンツページ。
 * クライアントJavaScriptを使わずに完結させている。
 */
export default async function ProfilePage({ searchParams }: PageProps<"/profile">) {
  const params = await searchParams;
  const langParam = Array.isArray(params.lang) ? params.lang[0] : params.lang;
  const locale: Locale = isLocale(langParam) ? langParam : "ja";
  const other: Locale = locale === "ja" ? "en" : "ja";

  return (
    <main className="mx-auto w-full max-w-3xl px-5 pt-10 pb-24 sm:px-8 sm:pt-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={localeHref("/", locale)}
          className="font-display text-[11px] tracking-[0.18em] text-lunar hover:text-starlight"
        >
          ← {t(ui.backToJourney, locale).toUpperCase()}
        </Link>
        <Link
          href={localeHref("/profile", other)}
          className="rounded-full border border-white/15 px-4 py-2 font-display text-[11px] tracking-[0.16em] text-lunar hover:border-white/40 hover:text-starlight"
          hrefLang={other}
        >
          {other === "en" ? "EN" : "JP"}
        </Link>
      </div>

      <header className="mt-10 border-b border-white/10 pb-10">
        <p className="font-display text-[10px] tracking-[0.4em] text-quantum uppercase">
          {t(profile.coreMessage, "en")}
        </p>
        <h1 className="mt-4 font-display text-4xl leading-tight font-semibold tracking-[0.05em] sm:text-5xl">
          {profile.name}
        </h1>
        <p className="mt-3 font-display text-sm tracking-[0.16em] text-lunar">
          {profile.tagline}
        </p>
        <p className="mt-6 text-[15px] leading-8 text-starlight/90">
          {t(profile.oneLine, locale)}
        </p>
        <p className="mt-3 text-sm leading-7 text-lunar">
          {t(profile.intro, locale)}
        </p>
      </header>

      {profileSections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          className="border-b border-white/10 py-10"
        >
          <h2 className="font-display text-[11px] tracking-[0.32em] text-lunar uppercase">
            {t(section.heading, locale)}
          </h2>
          <div className="mt-5 space-y-5">
            {section.paragraphs.map((paragraph, index) => (
              <p key={index} className="text-sm leading-8 text-starlight/85">
                {t(paragraph, locale)}
              </p>
            ))}
          </div>
          {section.bullets ? (
            <ul className="mt-5 space-y-2">
              {section.bullets.map((bullet, index) => (
                <li key={index} className="text-sm leading-7 text-lunar">
                  — {t(bullet, locale)}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}

      <section id="timeline" className="border-b border-white/10 py-10">
        <h2 className="font-display text-[11px] tracking-[0.32em] text-lunar uppercase">
          {t(ui.timeline, locale)}
        </h2>
        <ol className="mt-6 space-y-6">
          {timeline.map((entry, index) => (
            <li key={entry.id} className="flex gap-4">
              <span className="w-14 shrink-0 pt-1 font-display text-[10px] tracking-[0.16em] text-quantum">
                {entry.period
                  ? t(entry.period, locale)
                  : String(index + 1).padStart(2, "0")}
              </span>
              <span className="border-l border-white/10 pl-4">
                <span className="block text-sm text-starlight/90">
                  {t(entry.title, locale)}
                </span>
                <span className="mt-1 block text-[13px] leading-6 text-lunar">
                  {t(entry.detail, locale)}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section id="planets" className="border-b border-white/10 py-10">
        <h2 className="font-display text-[11px] tracking-[0.32em] text-lunar uppercase">
          {t(ui.starMap, locale)}
        </h2>
        <ul className="mt-6 space-y-6">
          {planets.map((planet) => (
            <li key={planet.id} id={`planet-${planet.id}`}>
              <div className="flex items-baseline gap-3">
                <span
                  className="font-display text-[10px] tracking-[0.28em]"
                  style={{ color: planet.accentColor }}
                >
                  {String(planet.order).padStart(2, "0")}
                </span>
                <h3 className="font-display text-base tracking-[0.1em]">
                  {planet.name}
                </h3>
                <span className="text-[11px] text-lunar">
                  {t(planet.theme, locale)}
                </span>
              </div>
              <p className="mt-2 text-[13px] leading-7 text-lunar">
                {t(planet.summary, locale)}
              </p>
              <Link
                href={`${localeHref("/", locale)}#${planet.id}`}
                className="mt-2 inline-block text-[11px] text-quantum underline underline-offset-4 hover:text-starlight"
              >
                {planet.name} →
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="contact" className="py-10">
        <h2 className="font-display text-[11px] tracking-[0.32em] text-lunar uppercase">
          Contact
        </h2>
        <ContactActions locale={locale} />
      </section>

      <footer className="border-t border-white/10 pt-6 text-[11px] text-lunar/60">
        <p>{t(ui.profilePageLead, locale)}</p>
        <p className="mt-2 font-display tracking-[0.14em]">
          © {new Date().getFullYear()} {profile.name}
        </p>
      </footer>
    </main>
  );
}
