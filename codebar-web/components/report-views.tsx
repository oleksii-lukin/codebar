import Link from 'next/link';
import type { Locale, Report } from '@codebar/skill/core/types';
import { PLAIN_LANGUAGE } from '@/lib/plain-language';
import { RecruiterReport } from './recruiter-report';
import { TechReport } from './tech-report';

interface Props {
  locale: Locale;
  report: Report;
  path: string;
  isTechView: boolean;
  /** Heading level of the report title: 2 where the page already has its own h1. */
  level: 1 | 2;
}

export function ReportViews({ locale, report, path, isTechView, level }: Props) {
  const { tabs } = PLAIN_LANGUAGE[locale];
  // Links rather than client state, so a copied address opens the same view.
  const views = [
    { href: path, label: tabs.recruiter, isActive: !isTechView },
    { href: `${path}?view=tech`, label: tabs.tech, isActive: isTechView },
  ];
  const View = isTechView ? TechReport : RecruiterReport;

  return (
    <>
      <nav aria-label={tabs.label} className="mb-8 inline-flex gap-1 rounded-xl bg-paper p-1.5 font-semibold">
        {views.map((view) => (
          <Link key={view.href} href={view.href} scroll={false} aria-current={view.isActive ? 'page' : undefined}
            className={`whitespace-nowrap rounded-lg px-3 py-2.5 md:px-5 ${view.isActive ? 'bg-accent text-accent-ink' : 'hover:bg-highlight'}`}>
            {view.label}
          </Link>
        ))}
      </nav>
      <View locale={locale} report={report} level={level} />
    </>
  );
}
