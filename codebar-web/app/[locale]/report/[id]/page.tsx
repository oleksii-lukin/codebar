import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { draftQuestions, MESSAGES, summarizeChecks } from '@codebar/skill/core/messages';
import type { Locale } from '@codebar/skill/core/types';
import { DICTIONARIES } from '@/lib/i18n';
import { findReport } from '@/lib/report-store';

interface Props {
  params: Promise<{ locale: Locale; id: string }>;
}

const RESULT_STYLE = { pass: '', fail: 'bg-stamp text-paper font-bold', not_observed: 'text-ink/70' };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const report = await findReport(id);
  if (!report) return {};
  const title = `${report.candidate.name}: ${MESSAGES[locale].verdicts[report.verdict.status]} — CodeBar`;
  const description = summarizeChecks(locale, report.verdict.status, report.checks);
  // Unlisted: shareable with a preview, but kept out of search results.
  return { title, description, openGraph: { title, description }, robots: { index: false, follow: false } };
}

export default async function ReportPage({ params }: Props) {
  const { locale, id } = await params;
  const report = await findReport(id);
  if (!report) notFound();
  const text = DICTIONARIES[locale].report;
  const messages = MESSAGES[locale];
  const { verdict, candidate, checks, redFlags, codeAudit, liveAudit } = report;
  const results = { pass: text.pass, fail: text.fail, not_observed: text.unknown };
  const readable: Record<string, string> = { '✓': text.yes, '✗': text.no };
  const questions = report.reviewMode === 'static' ? draftQuestions(locale, checks.map((check) => ({ ...check, actual: readable[check.actual] ?? check.actual, expected: readable[check.expected] ?? check.expected })), codeAudit.analyzedRepos) : report.interviewQuestions;

  return (
    <article className="mx-auto max-w-5xl px-5 py-10 [&_h2]:headline [&_h2]:mb-4 [&_h2]:mt-12 [&_h2]:text-4xl">
      <h1 className="text-2xl font-bold break-words">{candidate.name}</h1>
      <p className="headline mt-2 text-7xl md:text-9xl">{messages.verdicts[verdict.status]}</p>
      {verdict.overallScore !== null && (
        <p className="mt-3 text-2xl"><b>{text.score} {verdict.overallScore}/100</b> · {verdict.barDelta! >= 0 ? '+' : ''}{verdict.barDelta} {text.delta}</p>
      )}
      <p className="mt-3 max-w-[70ch]">{report.reviewMode === 'static' ? summarizeChecks(locale, verdict.status, checks) : verdict.summary}</p>
      <p className="mt-2 text-base">{report.reviewMode === 'static' ? text.static : text.reviewed}</p>

      {redFlags.length > 0 && (
        <>
          <h2>{text.flags}</h2>
          <ul className="bg-stamp p-5 font-bold text-paper">
            {redFlags.map((flag) => (
              <li key={flag.id} className="break-words">{messages.redFlags[flag.id]} {flag.citations.map((citation) => `${citation.file}:${citation.line}`).join(', ')}</li>
            ))}
          </ul>
        </>
      )}

      {checks.length > 0 && (
        <div className="mt-8 overflow-x-auto" tabIndex={0}>
          <table className="results min-w-[560px]">
            <thead><tr><th scope="col">{text.criterion}</th><th scope="col">{text.measured}</th><th scope="col">{text.bar}</th><th scope="col">{text.result}</th></tr></thead>
            <tbody>
              {checks.map((check) => (
                <tr key={check.id}>
                  <th scope="row" className="font-normal">{messages.checks[check.id]}</th>
                  <td>{readable[check.actual] ?? check.actual}</td>
                  <td>{readable[check.expected] ?? check.expected}</td>
                  <td className={RESULT_STYLE[check.outcome]}>{results[check.outcome]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {codeAudit.analyzedRepos.length > 0 && <h2>{text.repositories}</h2>}
      <ul className="space-y-2">
        {codeAudit.analyzedRepos.map((repository) => (
          <li key={repository.url} className="break-words">
            <a href={repository.url} rel="noreferrer nofollow" className="font-bold underline">{repository.name}</a>
            {' · '}{repository.code.sourceLines} {text.lines} · {text.pushed(repository.lastCommitDaysAgo)}
            {repository.isTutorialClone && ` · ${text.tutorial}`}
          </li>
        ))}
      </ul>

      {liveAudit.map((live) => (
        <section key={live.url}>
          <h2>{text.live}</h2>
          <p className="break-words">{live.url}</p>
          {live.error && <p className="font-bold">{text.liveMissing}: {live.error}</p>}
          {live.screenshots[0]?.startsWith('data:image/') && (
            // A data URI from PageSpeed: there is nothing for the image optimizer to fetch.
            // eslint-disable-next-line @next/next/no-img-element -- next/image cannot optimize inline data
            <img src={live.screenshots[0]} alt={text.screenshot} className="mt-4 w-56 border-2 border-ink" />
          )}
        </section>
      ))}

      <h2>{text.questions}</h2>
      <ol className="list-decimal space-y-3 pl-6">
        {questions.map((question) => <li key={question} className="max-w-[70ch] break-words">{question}</li>)}
      </ol>
      <p className="mt-10 border-t-2 border-ink pt-4 text-base">{text.synthetic} {text.share}</p>
    </article>
  );
}
