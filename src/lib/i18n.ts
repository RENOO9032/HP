import type { Locale, LocalizedText } from "@/types/content";

export const locales: Locale[] = ["ja", "en"];
export const defaultLocale: Locale = "ja";

export function t(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

export function isLocale(value: string | null | undefined): value is Locale {
  return value === "ja" || value === "en";
}

/** 言語切り替え時に付与するクエリ。要件 FR-08（URLで言語を維持する） */
export function localeHref(path: string, locale: Locale): string {
  return locale === defaultLocale ? path : `${path}?lang=${locale}`;
}

export const LOCALE_STORAGE_KEY = "rentaro-universe:locale";
