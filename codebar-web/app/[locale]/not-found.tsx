'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import type { Locale } from '@codebar/skill/core/types';
import { DICTIONARIES } from '@/lib/i18n';

// Next passes no params to not-found, so the locale is read on the client.
export default function NotFoundPage() {
  const { locale } = useParams<{ locale: Locale }>();
  const { notFound } = DICTIONARIES[locale] ?? DICTIONARIES.en;
  return (
    <div className="mx-auto max-w-3xl px-5 py-20">
      <h1 className="headline text-4xl md:text-5xl">{notFound.title}</h1>
      <p className="mb-8 mt-4">{notFound.body}</p>
      <Link href={`/${locale}`} className="action inline-block">{notFound.home}</Link>
    </div>
  );
}
