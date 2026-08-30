import { collaborationAreas } from "@/content/profile";
import { contactEmail, publishedSocials } from "@/content/socials";
import { ui } from "@/content/ui";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/content";

const subjects = {
  general: { ja: "はじめまして", en: "Hello" },
  research: { ja: "研究について", en: "About your research" },
  venture: { ja: "事業について", en: "About your venture" },
};

function mailto(locale: Locale, key: keyof typeof subjects) {
  const subject = encodeURIComponent(t(subjects[key], locale));
  return `mailto:${contactEmail}?subject=${subject}`;
}

/**
 * 要件 FR-12 / §11.5: 問い合わせは MVP では mailto でよい。
 * サーバー側でフォームを持たないため、スパム・入力検証の考慮も不要になる。
 */
export function ContactActions({
  locale,
  compact = false,
  showSocials = true,
}: {
  locale: Locale;
  compact?: boolean;
  /** SNSを別セクションで出すページ（/profile）では false にして重複を避ける */
  showSocials?: boolean;
}) {
  const actions: { key: keyof typeof subjects; label: string }[] = [
    { key: "general", label: t(ui.startConversation, locale) },
    { key: "research", label: t(ui.discussResearch, locale) },
    { key: "venture", label: t(ui.exploreVenture, locale) },
  ];

  return (
    <div className={compact ? "" : "mt-6"}>
      <p className="text-sm leading-7 text-lunar">{t(ui.contactLead, locale)}</p>

      <ul className="mt-4 flex flex-wrap gap-2">
        {collaborationAreas.map((area) => (
          <li
            key={area.en}
            className="rounded-full border border-white/12 px-3 py-1 text-[11px] text-lunar"
          >
            {t(area, locale)}
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {actions.map((action, index) => (
          <a
            key={action.key}
            href={mailto(locale, action.key)}
            className={`flex min-h-[48px] items-center justify-center rounded-full px-6 font-display text-xs tracking-[0.16em] transition-colors ${
              index === 0
                ? "bg-starlight text-space hover:bg-white"
                : "border border-white/20 text-starlight hover:border-white/50 hover:bg-white/5"
            }`}
          >
            {action.label.toUpperCase()}
          </a>
        ))}
      </div>

      <p className="mt-4 text-xs text-lunar">
        {t(ui.emailLabel, locale)}:{" "}
        <a
          href={`mailto:${contactEmail}`}
          className="text-quantum underline underline-offset-4 hover:text-starlight"
        >
          {contactEmail}
        </a>
      </p>

      {showSocials && publishedSocials.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-4">
          {publishedSocials.map((social) => (
            <li key={social.id}>
              <a
                href={social.href}
                target="_blank"
                rel="me noopener noreferrer"
                className="font-display text-xs tracking-[0.14em] text-lunar underline underline-offset-4 hover:text-starlight"
              >
                {social.label}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
