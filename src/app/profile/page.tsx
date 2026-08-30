import type { Metadata } from "next";
import Link from "next/link";
import { ContactActions } from "@/components/ui/ContactActions";
import { planets } from "@/content/planets";
import { contactGuide, profile, profileSections } from "@/content/profile";
import { socials } from "@/content/socials";
import { timeline } from "@/content/timeline";
import { ui } from "@/content/ui";
import { isLocale, localeHref, t } from "@/lib/i18n";
import type { Locale, LocalizedText } from "@/types/content";

export const metadata: Metadata = {
  title: "Profile",
  description: profile.metaDescription.ja,
  alternates: { canonical: "/profile" },
};

/**
 * セクション見出し。日本語表示のときは英語名も小さく添える。
 * ただし「SNS」「Timeline」のように日本語側がそのまま英字の見出しでは、
 * 同じ語が二度並ぶだけなので添えない。
 */
function SectionHeading({
  heading,
  locale,
  accentColor,
}: {
  heading: LocalizedText;
  locale: Locale;
  accentColor?: string;
}) {
  // 見出しにASCII以外（＝日本語）が含まれるときだけ英語名を添える
  const showEnglishName =
    locale === "ja" && /[^\u0020-\u007e]/.test(heading.ja);

  return (
    <h2 className="flex flex-wrap items-center gap-3">
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ background: accentColor ?? "#94A3B8" }}
      />
      <span className="font-display text-xs tracking-[0.24em] text-starlight uppercase">
        {t(heading, locale)}
      </span>
      {showEnglishName ? (
        <span className="font-display text-[10px] tracking-[0.28em] text-lunar/60 uppercase">
          {heading.en}
        </span>
      ) : null}
    </h2>
  );
}

/**
 * 要件 §7.4 / FR-07: 3Dを使わない通常のHTMLプロフィール。
 * 低性能端末、WebGL非対応環境、検索エンジン、スクリーンリーダー、
 * 急いで情報だけ確認したい相手のための主要コンテンツページ。
 * クライアントJavaScriptを使わずに完結させている。
 */
export default async function ProfilePage({
  searchParams,
}: PageProps<"/profile">) {
  const params = await searchParams;
  const langParam = Array.isArray(params.lang) ? params.lang[0] : params.lang;
  const locale: Locale = isLocale(langParam) ? langParam : "ja";
  const other: Locale = locale === "ja" ? "en" : "ja";

  /** 目次。本文セクションに加えて、Timeline 以降の固定セクションも並べる */
  const tableOfContents: { id: string; label: LocalizedText }[] = [
    ...profileSections.map((section) => ({
      id: section.id,
      label: section.heading,
    })),
    { id: "timeline", label: ui.timeline },
    { id: "planets", label: ui.starMap },
    { id: "sns", label: ui.sns },
    { id: "contact", label: ui.contactHeading },
  ];

  const hasPreparingSocial = socials.some(
    (social) => !(social.published && social.href.length > 0),
  );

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

      <nav
        aria-label={t(ui.contents, locale)}
        className="border-b border-white/10 py-8"
      >
        <h2 className="font-display text-[10px] tracking-[0.32em] text-lunar/70 uppercase">
          {t(ui.contents, locale)}
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {tableOfContents.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="inline-flex rounded-full border border-white/12 px-3 py-1.5 text-[12px] text-lunar hover:border-white/40 hover:text-starlight"
              >
                {t(item.label, locale)}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {profileSections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          className="scroll-mt-8 border-b border-white/10 py-10"
        >
          <SectionHeading
            heading={section.heading}
            locale={locale}
            accentColor={section.accentColor}
          />

          {section.lead ? (
            <p className="mt-4 text-[15px] leading-8 text-starlight/90">
              {t(section.lead, locale)}
            </p>
          ) : null}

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

          {section.highlights ? (
            <dl className="mt-7 border-t border-white/8">
              {section.highlights.map((highlight) => (
                <div
                  key={highlight.label.en}
                  className="grid gap-1 border-b border-white/8 py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6"
                >
                  <dt className="font-display text-[11px] tracking-[0.16em] text-lunar uppercase">
                    {t(highlight.label, locale)}
                  </dt>
                  <dd className="text-[13px] leading-7 text-starlight/80">
                    {t(highlight.detail, locale)}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}

          {section.note ? (
            <p className="mt-6 border-l-2 border-white/15 pl-4 text-xs leading-6 text-lunar/80">
              {t(section.note, locale)}
            </p>
          ) : null}
        </section>
      ))}

      <section
        id="timeline"
        className="scroll-mt-8 border-b border-white/10 py-10"
      >
        <SectionHeading heading={ui.timeline} locale={locale} />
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

      <section
        id="planets"
        className="scroll-mt-8 border-b border-white/10 py-10"
      >
        <SectionHeading heading={ui.starMap} locale={locale} />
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

      <section id="sns" className="scroll-mt-8 border-b border-white/10 py-10">
        <SectionHeading
          heading={ui.sns}
          locale={locale}
          accentColor="#8B5CF6"
        />
        <p className="mt-4 text-sm leading-7 text-lunar">
          {t(ui.snsLead, locale)}
        </p>
        <ul className="mt-6 space-y-5">
          {socials.map((social) => {
            const live = social.published && social.href.length > 0;
            return (
              <li key={social.id}>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  {live ? (
                    <a
                      href={social.href}
                      target="_blank"
                      rel="me noopener noreferrer"
                      className="font-display text-sm tracking-[0.14em] text-starlight underline underline-offset-4 hover:text-quantum"
                    >
                      {social.label}
                    </a>
                  ) : (
                    <span className="font-display text-sm tracking-[0.14em] text-lunar">
                      {social.label}
                    </span>
                  )}
                  {social.handle ? (
                    <span className="text-[12px] text-lunar/70">
                      {social.handle}
                    </span>
                  ) : (
                    <span className="rounded-full border border-white/12 px-2 py-0.5 font-display text-[10px] tracking-[0.14em] text-lunar/70">
                      {t(ui.snsPreparing, locale)}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-[13px] leading-7 text-lunar">
                  {t(social.purpose, locale)}
                </p>
              </li>
            );
          })}
        </ul>
        {hasPreparingSocial ? (
          <p className="mt-6 text-xs leading-6 text-lunar/60">
            {t(ui.snsPreparingNote, locale)}
          </p>
        ) : null}
      </section>

      <section id="contact" className="scroll-mt-8 py-10">
        <SectionHeading
          heading={ui.contactHeading}
          locale={locale}
          accentColor="#FBBF24"
        />
        <ContactActions locale={locale} showSocials={false} />

        <div className="mt-10 border-t border-white/8 pt-6">
          <p className="text-sm leading-7 text-lunar">
            {t(contactGuide.lead, locale)}
          </p>
          <dl className="mt-5">
            {contactGuide.tips.map((tip) => (
              <div
                key={tip.label.en}
                className="grid gap-1 border-b border-white/8 py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6"
              >
                <dt className="font-display text-[11px] tracking-[0.16em] text-lunar uppercase">
                  {t(tip.label, locale)}
                </dt>
                <dd className="text-[13px] leading-7 text-starlight/80">
                  {t(tip.detail, locale)}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 border-l-2 border-white/15 pl-4 text-xs leading-6 text-lunar/80">
            {t(contactGuide.note, locale)}
          </p>
        </div>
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
