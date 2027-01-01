import { draftQuestions, summarizeChecks } from './messages.ts';
import { decideVerdict, type VerdictInput } from './scoring.ts';
import type { Candidate, Locale, Report } from './types.ts';

export const REPORT_SCHEMA_URL = 'https://codebar.dev/schemas/report-v1.json';

export interface ReportInput extends VerdictInput {
  candidate: Candidate;
  baselineFingerprint: string;
  locale?: Locale;
}

export function buildReport(input: ReportInput): Report {
  const { candidate, baselineFingerprint, repositories, liveAudit, assessment, locale = 'en' } = input;
  const { verdict, checks, redFlags } = decideVerdict(input);
  return {
    $schema: REPORT_SCHEMA_URL,
    generatedAt: new Date().toISOString(),
    baselineFingerprint,
    reviewMode: assessment ? 'agent-reviewed' : 'static',
    candidate,
    verdict: { ...verdict, summary: assessment?.summary ?? summarizeChecks(locale, verdict.status, checks) },
    checks,
    redFlags,
    codeAudit: { analyzedRepos: repositories, proofSnippets: assessment?.proofSnippets ?? [] },
    liveAudit,
    interviewQuestions: assessment?.interviewQuestions ?? draftQuestions(locale, checks, repositories),
  };
}
