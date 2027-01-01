import { draftQuestions, MESSAGES, summarizeChecks } from '@codebar/skill/core/messages';
import { PASSING_SCORE } from '@codebar/skill/core/scoring';
import type { CheckOutcome, Locale, Report } from '@codebar/skill/core/types';
import { DICTIONARIES } from '@/lib/i18n';
import { VERDICT_STYLE } from '@/lib/verdict';
import { RedFlags } from './red-flags';

const RESULT_STYLE: Record<CheckOutcome, string> = { pass: 'meets', fail: 'misses', not_observed: 'text-ink/70' };
const HEADING = 'headline mb-4 mt-12 text-3xl';

export function TechReport({ locale, report, level }: { locale: Locale; report: Report; level: 1 | 2 }) {
  const Title = `h${level}` as const;
  const Subtitle = `h${level + 1}` as 'h2' | 'h3';
  const text = DICTIONARIES[locale].report;
  const messages = MESSAGES[locale];
  const { verdict, candidate, checks, codeAudit, liveAudit, reviewMode } = report;
  const results = { pass: text.pass, fail: text.fail, not_observed: text.unknown };
  // A value over several repositories carries one mark per repository.
  const show = (value: string) => value.replaceAll('✓', text.yes).replaceAll('✗', text.no);
  const questions = reviewMode === 'static'
    ? draftQuestions(locale, checks.map((check) => ({ ...check, actual: show(check.actual), expected: show(check.expected) })), codeAudit.analyzedRepos)
    : report.interviewQuestions;

  return (
    <>
      <Title className="break-words text-2xl font-bold">{candidate.name}</Title>
      <p className={`headline mt-2 text-4xl md:text-6xl ${VERDICT_STYLE[verdict.status]}`}>{messages.verdicts[verdict.status]}</p>
      {verdict.overallScore !== null && (
        <p className="mt-3 text-xl"><b>{text.score(verdict.overallScore)}</b>. {text.passingScore(PASSING_SCORE)}</p>
      )}
      <p className="mt-3 max-w-[70ch]">{reviewMode === 'static' ? summarizeChecks(locale, verdict.status, checks) : verdict.summary}</p>
      <p className="mt-2 text-base">{reviewMode === 'static' ? text.static : text.reviewed}</p>
      <RedFlags locale={locale} report={report} withCitations />

      {checks.length > 0 && (
        <div className="mt-8 overflow-x-auto" tabIndex={0}>
          <table className="results min-w-[560px]">
            <thead><tr><th scope="col">{text.criterion}</th><th scope="col">{text.measured}</th><th scope="col">{text.bar}</th><th scope="col">{text.result}</th></tr></thead>
            <tbody>
              {checks.map((check) => (
                <tr key={check.id}>
                  <th scope="row" className="font-normal">{messages.checks[check.id]}</th>
                  <td>{show(check.actual)}</td>
                  <td>{show(check.expected)}</td>
                  <td className={RESULT_STYLE[check.outcome]}>{results[check.outcome]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {codeAudit.analyzedRepos.length > 0 && <Subtitle className={HEADING}>{text.repositories}</Subtitle>}
      <ul className="space-y-2">
        {codeAudit.analyzedRepos.map((repository) => (
          <li key={repository.name} className="break-words">
            {repository.url
              ? <a href={repository.url} rel="noreferrer nofollow" className="font-bold underline">{repository.name}</a>
              : <b>{repository.name}</b>}
            {`: ${text.lines(repository.code.sourceLines)}, ${text.pushed(repository.lastCommitDaysAgo)}`}
            {repository.isTutorialClone && `, ${text.tutorial}`}
          </li>
        ))}
      </ul>

      {liveAudit.length > 0 && <Subtitle className={HEADING}>{text.live}</Subtitle>}
      {liveAudit.map((live) => (
        <section key={live.url} className="mb-5">
          <p className="break-words">{live.url}</p>
          {live.foundIn && <p className="text-base">{text.origins[live.foundIn]}</p>}
          {live.error && <p className="font-semibold">{text.liveMissing}: {live.error}</p>}
          {live.screenshots[0]?.startsWith('data:image/') && (
            // A data URI from PageSpeed: there is nothing for the image optimizer to fetch.
            // eslint-disable-next-line @next/next/no-img-element -- next/image cannot optimize inline data
            <img src={live.screenshots[0]} alt={text.screenshot} className="mt-4 w-56 rounded-[10px] border border-rule" />
          )}
        </section>
      ))}

      <Subtitle className={HEADING}>{text.questions}</Subtitle>
      <ol className="list-decimal space-y-3 pl-6">
        {questions.map((question) => <li key={question} className="max-w-[70ch] break-words">{question}</li>)}
      </ol>
    </>
  );
}
