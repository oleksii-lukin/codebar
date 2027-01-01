import { MESSAGES } from '@codebar/skill/core/messages';
import type { Locale } from '@codebar/skill/core/types';
import { DICTIONARIES } from '@/lib/i18n';

const SAMPLE_RATINGS = [[5, 3], [4, 1], [5, 0], [5, 4]];
const DOTS = [1, 2, 3, 4, 5];

function Rating({ value, label, column }: { value: number; label: string; column: number }) {
  return (
    <span role="img" aria-label={label} className="flex gap-1.5 py-1">
      {DOTS.map((dot) => (
        <span
          key={dot}
          style={{ '--delay': `${column * 250 + dot * 60}ms` } as React.CSSProperties}
          className={`size-4 rounded-full border-2 border-ink ${dot <= value ? 'inked bg-ink' : ''}`}
        />
      ))}
    </span>
  );
}

export function SampleTable({ locale }: { locale: Locale }) {
  const { sample } = DICTIONARIES[locale];
  const { verdicts } = MESSAGES[locale];
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={sample.caption}>
      <table className="results min-w-[640px] text-lg">
        <caption className="pb-2 text-left text-sm font-bold">{sample.caption}</caption>
        <thead>
          <tr>
            <th scope="col">{sample.criterion}</th>
            <th scope="col" className="headline whitespace-nowrap bg-highlight text-2xl md:text-4xl">{sample.candidate} A <span className="ml-2 inline-block -rotate-3 bg-stamp px-3 py-1 font-sans text-sm normal-case text-paper">{sample.top}</span></th>
            <th scope="col" className="headline whitespace-nowrap text-2xl md:text-4xl">{sample.candidate} B</th>
            <th scope="col" className="headline whitespace-nowrap text-2xl md:text-4xl">{sample.candidate} C</th>
          </tr>
        </thead>
        <tbody>
          {sample.rows.map((row, index) => (
            <tr key={row}>
              <th scope="row" className="font-normal">{row}</th>
              {SAMPLE_RATINGS[index].map((value, column) => (
                <td key={column} className={column === 0 ? 'bg-highlight' : ''}><Rating value={value} label={sample.rating(value)} column={column} /></td>
              ))}
              {index === 0 ? <td rowSpan={sample.rows.length}>{sample.noCode}</td> : null}
            </tr>
          ))}
          <tr className="font-bold">
            <th scope="row">{sample.verdict}</th>
            <td className="bg-highlight">{verdicts.MEETS_BAR} · 88</td>
            <td>{verdicts.BELOW_BAR} · 58</td>
            <td>{sample.ask}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
