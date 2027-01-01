import { summarizeChecks } from '@codebar/skill/core/messages';
import { DICTIONARIES } from '@/lib/i18n';
import type { CheckOutcome, Locale, Report } from '@codebar/skill/core/types';
import { PLAIN_LANGUAGE } from '@/lib/plain-language';
import { VERDICT_STYLE } from '@/lib/verdict';
import { RedFlags } from './red-flags';

const QUESTION_LIMIT = 4;

export function RecruiterReport({ locale, report, level }: { locale: Locale; report: Report; level: 1 | 2 }) {
  const Title = `h${level}` as const;
  const Subtitle = `h${level + 1}` as 'h2' | 'h3';
  const text = PLAIN_LANGUAGE[locale];
  const labels = DICTIONARIES[locale].report;
  const { verdict, candidate, checks, reviewMode } = report;
  const isJudged = verdict.status !== 'INSUFFICIENT_EVIDENCE';
  const withOutcome = (outcome: CheckOutcome) => (isJudged ? checks.filter((check) => check.outcome === outcome) : []);
  const confirmed = withOutcome('pass');
  const unchecked = withOutcome('not_observed');
  const derived = withOutcome('fail').slice(0, QUESTION_LIMIT).map((check) => text.checks[check.id].question);
  const fallback = derived.length > 0 ? derived : [text.generalQuestion];
  const questions = reviewMode === 'agent-reviewed' ? report.interviewQuestions : fallback;

  return (
    <>
      <Title className={`headline break-words ${level === 1 ? 'text-4xl md:text-6xl' : 'text-3xl md:text-5xl'}`}>
        {candidate.name}: <span className={VERDICT_STYLE[verdict.status]}>{text.headline[verdict.status]}</span>
      </Title>
      <p className="mt-4 max-w-[70ch]">{reviewMode === 'agent-reviewed' ? verdict.summary : summarizeChecks(locale, verdict.status, checks)}</p>
      <dl className="mt-4 space-y-1 text-base">
        <div><dt className="inline font-bold">{labels.repositories}: </dt><dd className="inline">{report.codeAudit.analyzedRepos.map((repository) => repository.name).join(', ') || labels.nothingFound}</dd></div>
        <div>
          <dt className="inline font-bold">{labels.live}: </dt>
          <dd className="inline break-words">
            {report.liveAudit.map((live) => `${new URL(live.url).host}${live.foundIn ? ` (${labels.origins[live.foundIn]})` : ''}`).join(', ') || labels.nothingFound}
          </dd>
        </div>
      </dl>
      <RedFlags locale={locale} report={report} />
      <div className="mt-8 grid items-start gap-6 md:grid-cols-2">
        <section className="rounded-[14px] bg-paper p-7">
          <Subtitle className="headline mb-4 text-3xl">{text.confirmed}</Subtitle>
          {confirmed.length === 0 ? <p>{text.nothingConfirmed}</p> : (
            <ul className="list-disc space-y-3 pl-5">{confirmed.map((check) => <li key={check.id}>{text.checks[check.id].confirmed}</li>)}</ul>
          )}
        </section>
        <section className="rounded-[14px] bg-paper p-7">
          <Subtitle className="headline mb-4 text-3xl">{text.ask}</Subtitle>
          <ul className="list-disc space-y-3 pl-5">{questions.map((question) => <li key={question} className="break-words">{question}</li>)}</ul>
        </section>
      </div>
      {unchecked.length > 0 && (
        <p className="mt-5 max-w-[80ch] text-base">{text.unchecked}: {unchecked.map((check) => text.checks[check.id].topic).join(', ')}.</p>
      )}
      <p className="mt-6 max-w-[70ch]">{text.note}</p>
    </>
  );
}
