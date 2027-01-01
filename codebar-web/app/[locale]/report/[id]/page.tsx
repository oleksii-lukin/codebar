import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MESSAGES, summarizeChecks } from '@codebar/skill/core/messages';
import type { Locale } from '@codebar/skill/core/types';
import { ReportViews } from '@/components/report-views';
import { DICTIONARIES } from '@/lib/i18n';
import { findReport } from '@/lib/report-store';

interface Props {
  params: Promise<{ locale: Locale; id: string }>;
  searchParams: Promise<{ view?: string }>;
}

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { locale, id } = await params;
  const report = await findReport(id);
  if (!report) return {};
  const title = `${report.candidate.name}: ${MESSAGES[locale].verdicts[report.verdict.status]} — CodeBar`;
  const description = summarizeChecks(locale, report.verdict.status, report.checks);
  // Unlisted: shareable with a preview, but kept out of search results.
  return { title, description, openGraph: { title, description }, robots: { index: false, follow: false } };
}

export default async function ReportPage({ params, searchParams }: Props) {
  const { locale, id } = await params;
  const report = await findReport(id);
  if (!report) notFound();
  const text = DICTIONARIES[locale].report;
  const isTechView = (await searchParams).view === 'tech';

  return (
    <article className="mx-auto max-w-5xl px-5 py-10">
      <ReportViews locale={locale} report={report} path={`/${locale}/report/${id}`} isTechView={isTechView} level={1} />
      <p className="mt-10 border-t border-rule pt-4 text-base">{text.synthetic} {text.share}</p>
    </article>
  );
}
