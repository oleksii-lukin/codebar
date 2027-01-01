'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Locale } from '@codebar/skill/core/types';
import { LOCALES } from '@/lib/locales';

export function LanguageSwitch({ current, label }: { current: Locale; label: string }) {
  const path = usePathname();
  return (
    <span role="group" aria-label={label} className="flex gap-1">
      {LOCALES.map((locale) => (
        <Link
          key={locale}
          href={path.replace(/^\/[a-z]{2}(?=\/|$)/, `/${locale}`)}
          hrefLang={locale}
          aria-current={locale === current ? 'true' : undefined}
          className={`px-2 uppercase ${locale === current ? 'rounded-md bg-accent text-accent-ink' : 'hover:underline'}`}
        >
          {locale}
        </Link>
      ))}
    </span>
  );
}
