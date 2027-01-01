import { MESSAGES } from '@codebar/skill/core/messages';
import type { Locale, Report } from '@codebar/skill/core/types';
import { DICTIONARIES } from '@/lib/i18n';

export function RedFlags({ locale, report, withCitations }: { locale: Locale; report: Report; withCitations?: boolean }) {
  if (report.redFlags.length === 0) return null;
  return (
    <section className="mt-8 rounded-[14px] border-2 border-alert bg-paper p-6">
      <h2 className="headline mb-2 text-2xl text-alert">{DICTIONARIES[locale].report.flags}</h2>
      <ul>
        {report.redFlags.map((flag) => (
          <li key={flag.id} className="break-words">
            {MESSAGES[locale].redFlags[flag.id]} {withCitations && flag.citations.map((citation) => `${citation.file}:${citation.line}`).join(', ')}
          </li>
        ))}
      </ul>
    </section>
  );
}
