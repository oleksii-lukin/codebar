import type { Metadata } from 'next';
import { Golos_Text, Sofia_Sans_Semi_Condensed } from 'next/font/google';
import { notFound } from 'next/navigation';
import { Masthead } from '@/components/masthead';
import { DICTIONARIES } from '@/lib/i18n';
import { isLocale, LOCALES } from '@/lib/locales';
import { THEME_STORAGE_KEY } from '@/lib/theme';
import '../globals.css';

const headline = Sofia_Sans_Semi_Condensed({ subsets: ['latin', 'cyrillic'], weight: '800', variable: '--font-headline' });
const body = Golos_Text({ subsets: ['latin', 'cyrillic'], variable: '--font-body' });

interface Props {
  params: Promise<{ locale: string }>;
  children: React.ReactNode;
}

const RESTORE_THEME = `try{const t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch{}`;

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Omit<Props, 'children'>): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? DICTIONARIES[locale].meta : {};
}

export default async function LocaleLayout({ params, children }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = DICTIONARIES[locale];
  return (
    // The script below sets data-theme before React hydrates.
    <html lang={locale} className={`${headline.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: RESTORE_THEME }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans text-lg">
        <Masthead locale={locale} dictionary={dictionary} />
        <main id="content" className="flex-1">{children}</main>
        <footer className="bg-banner px-5 py-8 md:px-14"><p className="mx-auto max-w-[1216px]">{dictionary.footer}</p></footer>
      </body>
    </html>
  );
}
