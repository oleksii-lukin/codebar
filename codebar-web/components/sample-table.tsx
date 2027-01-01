import { MESSAGES } from '@codebar/skill/core/messages';
import type { CheckOutcome, Locale } from '@codebar/skill/core/types';
import { DICTIONARIES } from '@/lib/i18n';

// The same three states a real report has, so the sample promises nothing the product cannot show.
const OUTCOME_STYLE: Record<CheckOutcome, string> = { pass: 'meets', fail: 'misses', not_observed: '' };
const SAMPLE_OUTCOMES: [CheckOutcome, CheckOutcome][] = [['pass', 'fail'], ['pass', 'fail'], ['pass', 'fail'], ['pass', 'pass']];

function Outcome({ outcome, label, column }: { outcome: CheckOutcome; label: string; column: number }) {
  return (
    <span className={`flex items-center gap-2.5 whitespace-nowrap ${OUTCOME_STYLE[outcome]}`}>
      <span
        aria-hidden
        style={{ '--delay': `${column * 250}ms` } as React.CSSProperties}
        className={`size-4 shrink-0 rounded-full border-2 border-current ${outcome === 'pass' ? 'inked bg-current' : ''}`}
      />
      {label}
    </span>
  );
}

export function SampleTable({ locale }: { locale: Locale }) {
  const { sample, report } = DICTIONARIES[locale];
  const { verdicts } = MESSAGES[locale];
  const labels: Record<CheckOutcome, string> = { pass: report.pass, fail: report.fail, not_observed: report.unknown };
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={sample.caption}>
      <table className="results min-w-[640px] text-lg">
        <caption className="pb-2 text-left text-sm font-semibold">{sample.caption}</caption>
        <thead>
          <tr>
            <th scope="col">{sample.criterion}</th>
            {['A', 'B', 'C'].map((letter, column) => (
              <th key={letter} scope="col" className={`headline whitespace-nowrap text-2xl ${column === 0 ? 'bg-highlight' : ''}`}>{sample.candidate} {letter}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sample.rows.map((row, index) => (
            <tr key={row}>
              <th scope="row" className="font-semibold">{row}</th>
              {SAMPLE_OUTCOMES[index].map((outcome, column) => (
                <td key={column} className={column === 0 ? 'bg-highlight' : ''}><Outcome outcome={outcome} label={labels[outcome]} column={column} /></td>
              ))}
              {index === 0 ? <td rowSpan={sample.rows.length}>{sample.noCode}</td> : null}
            </tr>
          ))}
          <tr className="font-semibold">
            <th scope="row">{sample.verdict}</th>
            <td className="meets bg-highlight">{verdicts.MEETS_BAR}</td>
            <td className="misses">{verdicts.BELOW_BAR}</td>
            <td>{sample.ask}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
