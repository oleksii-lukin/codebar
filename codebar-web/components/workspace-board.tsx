'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { MESSAGES } from '@codebar/skill/core/messages';
import type { Locale, Report } from '@codebar/skill/core/types';
import { DICTIONARIES } from '@/lib/i18n';
import { requestAudit, type AuditResult } from '@/lib/request-audit';
import { meetsCriteria, VERDICT_STYLE } from '@/lib/verdict';

const CANDIDATE_LIMIT = 5;

type Row = { label: string; result: AuditResult };
type Submission = { label: string; field: 'githubUrl' | 'resume'; value: string | File };

const FILTERS: Record<'tutorials' | 'live' | 'meets', (report: Report) => boolean> = {
  tutorials: (report) => report.codeAudit.analyzedRepos.some((repository) => !repository.isTutorialClone),
  live: (report) => report.liveAudit.some((live) => live.lighthouse.performance !== null),
  meets: meetsCriteria,
};
type FilterId = keyof typeof FILTERS;

export function WorkspaceBoard({ locale }: { locale: Locale }) {
  const dictionary = DICTIONARIES[locale];
  const { workspace, form } = dictionary;
  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState<FilterId[]>([]);
  const isPending = rows.length < total;

  async function compareCandidates(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const links = String(fields.get('urls')).split('\n').map((line) => line.trim()).filter(Boolean);
    const resumes = (fields.getAll('resumes') as File[]).filter((resume) => resume.size > 0);
    const submissions: Submission[] = [
      ...links.map((link) => ({ label: link, field: 'githubUrl' as const, value: link })),
      ...resumes.map((resume) => ({ label: resume.name, field: 'resume' as const, value: resume })),
    ].slice(0, CANDIDATE_LIMIT);
    const file = fields.get('baseline') as File;
    const baseline = file.size > 0 ? await file.text() : null;
    setError(submissions.length === 0 ? dictionary.errors.no_input : null);
    if (submissions.length === 0) return;
    setRows([]);
    setTotal(submissions.length);
    // Sequential on purpose: parallel audits would burn the GitHub quota before the first one finishes.
    for (const { label, field, value } of submissions) {
      const form = new FormData();
      form.set(field, value);
      form.set('preset', String(fields.get('preset')));
      if (baseline !== null) form.set('baseline', baseline);
      const result = await requestAudit(form);
      setRows((previous) => [...previous, { label, result }]);
    }
  }

  const shown = rows.filter(({ result }) => 'error' in result || active.every((id) => FILTERS[id](result.report)));
  const ranked = [...shown].sort((left, right) => scoreOf(right) - scoreOf(left));

  return (
    <>
      <form onSubmit={compareCandidates} className="grid gap-4 md:grid-cols-[1fr_1.4fr_auto] md:items-end">
        <div className="space-y-3">
          <label className="block font-bold">{workspace.baseline}
            <input type="file" name="baseline" accept="application/json,.json" className="field mt-1 font-normal" />
          </label>
          <label className="block font-bold">{workspace.orPreset}
            <select name="preset" className="field mt-1 font-normal">
              {Object.entries(form.presets).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
        </div>
        <div className="space-y-3">
          <label className="block font-bold">{workspace.urls}
            <textarea name="urls" rows={3} placeholder="https://github.com/owner" className="field mt-1 block font-normal" />
          </label>
          <label className="block font-bold">{workspace.resumes}
            <input type="file" name="resumes" multiple accept="application/pdf,.pdf" className="field mt-1 font-normal" />
          </label>
        </div>
        <button disabled={isPending} className="action">{workspace.submit}</button>
      </form>
      <p className="mt-2 text-sm">{form.consent}</p>
      <p role="alert" className="mt-2 font-bold text-alert">{error}</p>

      <fieldset className="my-6 flex flex-wrap gap-6">
        {(Object.keys(FILTERS) as FilterId[]).map((id) => (
          <label key={id} className="flex items-center gap-2">
            <input
              type="checkbox"
              className="size-5 accent-accent"
              checked={active.includes(id)}
              onChange={() => setActive(active.includes(id) ? active.filter((other) => other !== id) : [...active, id])}
            />
            {workspace.filters[id]}
          </label>
        ))}
      </fieldset>
      <p aria-live="polite" className="mb-2 font-bold">
        {total > 0 && workspace.progress(rows.length, total)}
        {rows.length > shown.length && ` · ${workspace.hidden(rows.length - shown.length)}`}
      </p>

      <div className="overflow-x-auto" tabIndex={0}>
        <table className="results min-w-[800px]">
          <thead>
            <tr>{[workspace.candidate, workspace.verdict, workspace.delta, workspace.repo, workspace.live, workspace.flags].map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr>
          </thead>
          <tbody>
            {total === 0 && <tr><td colSpan={6}>{workspace.empty}</td></tr>}
            {ranked.map(({ label, result }, position) => {
              if ('error' in result) {
                return <tr key={`${label}-${position}`}><th scope="row" className="break-all">{label}</th><td colSpan={5} className="text-alert">{dictionary.errors[result.error]}</td></tr>;
              }
              const { report, id } = result;
              const repositories = report.codeAudit.analyzedRepos;
              return (
                <tr key={id}>
                  <th scope="row">{report.candidate.name}<br /><Link href={`/${locale}/report/${id}`} className="font-normal underline">{workspace.open}</Link></th>
                  <td className={VERDICT_STYLE[report.verdict.status]}>{MESSAGES[locale].verdicts[report.verdict.status]}</td>
                  <td>{report.verdict.barDelta === null ? '—' : `${report.verdict.barDelta >= 0 ? '+' : ''}${report.verdict.barDelta}`}</td>
                  <td>{repositories.map((repository) => `${repository.name} · ★ ${repository.stars}`).join(', ') || '—'}</td>
                  <td>
                    {report.liveAudit.length === 0 ? '—' : report.liveAudit.map((live) => (
                      <div key={live.url} className="whitespace-nowrap">{new URL(live.url).host}: {live.lighthouse.performance ?? '—'} / {live.lighthouse.seo ?? '—'}</div>
                    ))}
                  </td>
                  <td className={report.redFlags.length > 0 ? 'misses' : ''}>{report.redFlags.map((flag) => MESSAGES[locale].redFlags[flag.id]).join(', ') || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

function scoreOf({ result }: Row): number {
  return 'report' in result ? result.report.verdict.overallScore ?? -1 : -2;
}
