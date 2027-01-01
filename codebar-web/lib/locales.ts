import type { Locale } from '@codebar/skill/core/types';

export const LOCALES: readonly Locale[] = ['en', 'ru', 'uk'];
export const DEFAULT_LOCALE: Locale = 'en';

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}
