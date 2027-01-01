import Link from 'next/link';
import type { Locale } from '@codebar/skill/core/types';
import { ReportViews } from '@/components/report-views';
import { SampleTable } from '@/components/sample-table';
import { SandboxForm } from '@/components/sandbox-form';
import { DICTIONARIES, INSTALL_COMMAND } from '@/lib/i18n';
import { buildSampleReport } from '@/lib/sample-report';

const WRAP = 'mx-auto max-w-[1328px] px-5 md:px-14';
const HEADING = 'headline text-4xl md:text-5xl';

interface Props {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ view?: string }>;
}

export default async function LandingPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const dictionary = DICTIONARIES[locale];
  const { hero, sample, steps, roles, limits, privacy, install } = dictionary;
  const isTechView = (await searchParams).view === 'tech';
  const readers = [
    { ...roles.lead, href: `/${locale}/docs` },
    { ...roles.recruiter, href: `/${locale}/workspace` },
  ];

  return (
    <>
      <section className={`${WRAP} pb-16 pt-9`}>
        <h1 className="headline text-[clamp(2.75rem,6vw,4.5rem)]">{hero.title}</h1>
        <p className="mt-4 max-w-[70ch] text-xl">{hero.lede}</p>
        <p className="mt-3"><a href="#sandbox" className="font-bold underline">{sample.tryLink}</a></p>
        <div className="mt-10 border-t border-rule pt-6">
          <p className="mb-4 text-sm font-semibold">{sample.reportCaption}</p>
          <ReportViews locale={locale} report={buildSampleReport(locale)} path={`/${locale}`} isTechView={isTechView} level={2} />
        </div>
        <h2 className={`${HEADING} mb-6 mt-16`}>{sample.compareTitle}</h2>
        <SampleTable locale={locale} />
      </section>

      <section id="sandbox" className="bg-banner py-16">
        <div className={WRAP}>
          <h2 className={`${HEADING} mb-6`}>{sample.tryTitle}</h2>
          <SandboxForm locale={locale} />
        </div>
      </section>

      <section className="bg-paper py-20">
        <div className={WRAP}>
          <h2 className={HEADING}>{steps.title}</h2>
          <ol className="mt-10 border-t border-rule">
            {steps.items.map(([title, text], index) => (
              <li key={title} className="grid gap-x-8 gap-y-2 border-b border-rule py-7 md:grid-cols-[5rem_1fr_1.4fr]">
                <span aria-hidden className="headline text-5xl text-heading">{index + 1}</span>
                <h3 className="text-2xl font-bold text-balance">{title}</h3>
                <p className="max-w-[65ch]">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-20">
        <div className={WRAP}>
          <h2 className={HEADING}>{roles.title}</h2>
          <div className="mt-10 grid rounded-[14px] bg-paper md:grid-cols-2">
            {readers.map((reader, index) => (
              <div key={reader.href} className={`flex flex-col items-start p-8 md:p-10 ${index === 0 ? 'border-b border-rule md:border-b-0 md:border-r' : ''}`}>
                <h3 className="headline text-3xl">{reader.title}</h3>
                <p className="mb-6 mt-4 max-w-[55ch]">{reader.body}</p>
                <Link href={reader.href} className="action mt-auto">{reader.action}</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper py-20">
        <div className={WRAP}>
          <h2 className={HEADING}>{limits.title}</h2>
          <ul className="mt-10 border-t border-rule">
            {limits.items.map((item) => <li key={item} className="border-b border-rule py-6 text-xl text-balance">{item}</li>)}
          </ul>
        </div>
      </section>

      <section className="py-20">
        <div className={WRAP}>
          <h2 className={HEADING}>{privacy.title}</h2>
          <table className="results mt-10">
            <thead><tr>{privacy.head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
            <tbody>
              {privacy.rows.map(([data, destination]) => (
                <tr key={data}><th scope="row" className="w-1/3">{data}</th><td>{destination}</td></tr>
              ))}
            </tbody>
          </table>
          <h2 className={`${HEADING} mt-20`}>{install.title}</h2>
          <pre tabIndex={0} className="mt-8 whitespace-pre-wrap break-words rounded-[14px] bg-code p-6 text-base text-code-ink"><code>{INSTALL_COMMAND}</code></pre>
          <p className="mt-3">{install.note}</p>
        </div>
      </section>
    </>
  );
}
