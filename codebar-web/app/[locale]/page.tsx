import Link from 'next/link';
import type { Locale } from '@codebar/skill/core/types';
import { SampleTable } from '@/components/sample-table';
import { SandboxForm } from '@/components/sandbox-form';
import { DICTIONARIES, INSTALL_COMMAND } from '@/lib/i18n';

const WRAP = 'mx-auto max-w-[1328px] px-5 md:px-14';
const HEADING = 'headline text-5xl md:text-7xl';

export default async function LandingPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const dictionary = DICTIONARIES[locale];
  const { hero, steps, roles, limits, privacy, install } = dictionary;
  const readers = [
    { ...roles.lead, href: `/${locale}/docs` },
    { ...roles.recruiter, href: `/${locale}/workspace` },
  ];

  return (
    <>
      <section id="sandbox" className={`${WRAP} pb-16 pt-9`}>
        <h1 className="headline text-[clamp(3.5rem,9vw,8rem)]">{hero.title}</h1>
        <p className="mb-6 mt-4 max-w-[70ch] text-xl">{hero.lede}</p>
        <SandboxForm locale={locale} />
        <div className="mt-8"><SampleTable locale={locale} /></div>
      </section>

      <section className="bg-paper py-20">
        <div className={WRAP}>
          <h2 className={HEADING}>{steps.title}</h2>
          <ol className="mt-10 border-t-2 border-ink">
            {steps.items.map(([title, text], index) => (
              <li key={title} className="grid gap-x-8 gap-y-2 border-b-2 border-ink py-7 md:grid-cols-[5rem_1fr_1.4fr]">
                <span aria-hidden className="headline text-6xl text-stamp">{index + 1}</span>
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
          <div className="mt-10 grid border-2 border-ink bg-paper md:grid-cols-2">
            {readers.map((reader, index) => (
              <div key={reader.href} className={`flex flex-col items-start p-8 md:p-10 ${index === 0 ? 'border-b-2 border-ink md:border-b-0 md:border-r-2' : ''}`}>
                <h3 className="headline text-4xl">{reader.title}</h3>
                <p className="mb-6 mt-4 max-w-[55ch]">{reader.body}</p>
                <Link href={reader.href} className="action mt-auto">{reader.action}</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-stamp py-20 text-paper">
        <div className={WRAP}>
          <h2 className={HEADING}>{limits.title}</h2>
          <ul className="mt-10 border-t-2 border-paper">
            {limits.items.map((item) => <li key={item} className="border-b-2 border-paper py-6 text-2xl text-balance">{item}</li>)}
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
          <pre tabIndex={0} className="mt-8 overflow-x-auto bg-ink p-6 text-base text-paper"><code>{INSTALL_COMMAND}</code></pre>
          <p className="mt-3">{install.note}</p>
        </div>
      </section>
    </>
  );
}
