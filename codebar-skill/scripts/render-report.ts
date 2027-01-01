import { MESSAGES, type Locale, type Report } from '../core/index.ts';

const MARKS = { pass: '✅', fail: '❌', not_observed: '➖' };

// Candidate-controlled strings (names, paths, notes) must not break out of their Markdown cell or inject markup.
export function escapeMarkdown(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').replace(/[|<>[\]]/g, (character) => `\\${character}`);
}

export function renderReport(report: Report, locale: Locale): string {
  const messages = MESSAGES[locale];
  const { verdict, candidate } = report;
  const score = verdict.overallScore === null ? '—' : `${verdict.overallScore}/100 (${verdict.barDelta! >= 0 ? '+' : ''}${verdict.barDelta})`;
  const section = (title: string, lines: string[]) => (lines.length > 0 ? ['', `## ${title}`, '', ...lines] : []);
  return [
    `# ${escapeMarkdown(candidate.name)} — ${messages.verdicts[verdict.status]}`,
    '',
    `**Score:** ${score} · **Review:** ${report.reviewMode} · **Baseline:** \`${report.baselineFingerprint}\``,
    '',
    escapeMarkdown(verdict.summary),
    ...section('Red flags', report.redFlags.map((flag) =>
      `- ${messages.redFlags[flag.id]}: ${flag.citations.map((citation) => `\`${escapeMarkdown(citation.file)}:${citation.line}\``).join(', ')}`)),
    ...section('Criteria checks', ['| | Check | Candidate | Required |', '|---|---|---|---|', ...report.checks.map((check) =>
      `| ${MARKS[check.outcome]} | ${messages.checks[check.id]} | ${escapeMarkdown(check.actual)} | ${escapeMarkdown(check.expected)} |`)]),
    ...section('Repositories', report.codeAudit.analyzedRepos.map((repository) =>
      `- [${escapeMarkdown(repository.name)}](${repository.url}): ${repository.code.sourceLines} lines, last push ${repository.lastCommitDaysAgo} days ago${repository.isTutorialClone ? ', looks like a tutorial' : ''}`)),
    ...section('Code evidence', report.codeAudit.proofSnippets.map((snippet) =>
      `- \`${escapeMarkdown(snippet.file)}:${snippet.line}\` — ${escapeMarkdown(snippet.note)}`)),
    ...section('Live deployments', report.liveAudit.map((live) =>
      `- ${escapeMarkdown(live.url)}: ${live.error ? escapeMarkdown(live.error) : `performance ${live.lighthouse.performance ?? '—'}, accessibility ${live.lighthouse.accessibility ?? '—'}, SEO ${live.lighthouse.seo ?? '—'}`}`)),
    ...section('Interview questions', report.interviewQuestions.map((question, index) => `${index + 1}. ${escapeMarkdown(question)}`)),
    '',
    '_Decision support only. A person reviews the evidence and makes the hiring decision._',
    '',
  ].join('\n');
}

export function renderLeaderboard(reports: Report[], locale: Locale): string {
  const ranked = [...reports].sort((left, right) => (right.verdict.overallScore ?? -1) - (left.verdict.overallScore ?? -1));
  return [
    '# Leaderboard',
    '',
    '| # | Candidate | Verdict | Score | Against passing score | Red flags |',
    '|---|---|---|---|---|---|',
    ...ranked.map((report, index) => `| ${index + 1} | ${escapeMarkdown(report.candidate.name)} | ${MESSAGES[locale].verdicts[report.verdict.status]} | ${report.verdict.overallScore ?? '—'} | ${report.verdict.barDelta ?? '—'} | ${report.redFlags.length} |`),
    '',
  ].join('\n');
}
