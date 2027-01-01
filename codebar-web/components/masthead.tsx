import Link from 'next/link';
import type { Locale } from '@codebar/skill/core/types';
import type { Dictionary } from '@/lib/i18n';
import { LanguageSwitch } from './language-switch';
import { ThemeToggle } from './theme-toggle';

export function Masthead({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const { nav } = dictionary;
  return (
    <header className="bg-banner">
      <a href="#content" className="sr-only focus:not-sr-only focus:block focus:p-3">{nav.skip}</a>
      <nav className="mx-auto flex max-w-[1328px] flex-wrap items-center gap-x-7 gap-y-2 px-5 py-4 font-semibold md:px-14">
        <Link href={`/${locale}`} className="mr-auto text-xl text-heading">CodeBar</Link>
        <Link href={`/${locale}#sandbox`} className="hover:underline">{nav.sandbox}</Link>
        <Link href={`/${locale}/docs`} className="hover:underline">{nav.docs}</Link>
        <Link href={`/${locale}/workspace`} className="hover:underline">{nav.workspace}</Link>
        <LanguageSwitch current={locale} label={nav.language} />
        <ThemeToggle label={nav.theme} />
      </nav>
    </header>
  );
}
