import { detectStack } from './stack-catalog.ts';
import type {
  AgentAssessment, BarCheck, Baseline, CheckId, CheckOutcome, CodeEvidence, LiveEvidence, RedFlag,
  RepositoryEvidence, Report, VerdictStatus,
} from './types.ts';

export const PASSING_SCORE = 70;
const STRONG_SCORE = 85;
const CODE_SHARE = 0.7;
const MIN_SOURCE_LINES = 200;
const MIN_OBSERVED_CODE_CHECKS = 3;
// `maxAnyTolerance` is read as "per 1000 lines", with half an occurrence of slack for large codebases.
const ANY_SLACK_PER_THOUSAND_LINES = 0.5;
const COMPONENT_SIZE_SLACK = 1.5;

const CHECK_WEIGHTS: Record<CheckId, number> = {
  language: 2, strictTypeScript: 2, anyUsage: 2, suppressions: 1, tests: 2, frameworks: 1, validation: 1,
  componentSize: 1, continuousIntegration: 1, httpHealth: 2, performance: 2, accessibility: 2, seoMeta: 1,
  mobileLayout: 1, consoleErrors: 1,
};

function toOutcome(isMet: boolean | null): CheckOutcome {
  if (isMet === null) return 'not_observed';
  return isMet ? 'pass' : 'fail';
}

function buildCheck(id: CheckId, area: BarCheck['area'], isMet: boolean | null, actual: unknown, expected: unknown): BarCheck {
  const observed = isMet === null ? '—' : String(actual);
  return { id, area, outcome: toOutcome(isMet), weight: CHECK_WEIGHTS[id], actual: observed, expected: String(expected) };
}

function intersects(found: string[], wanted: string[]): boolean {
  return found.some((name) => wanted.includes(name));
}

export function evaluateCode(baseline: Baseline, code: CodeEvidence): BarCheck[] {
  const { stack, explicitRules, implicitMetrics } = baseline;
  const isTyped = code.primaryLanguage === 'TypeScript';
  const anyDensity = (code.anyCount * 1000) / Math.max(code.sourceLines, 1);
  const frameworks = detectStack('frameworks', code.dependencies);
  const validation = detectStack('validation', code.dependencies);
  const checks = [
    buildCheck('language', 'code', code.primaryLanguage === stack.primaryLanguage, code.primaryLanguage, stack.primaryLanguage),
    buildCheck('anyUsage', 'code', isTyped ? anyDensity <= explicitRules.maxAnyTolerance + ANY_SLACK_PER_THOUSAND_LINES : null,
      `${anyDensity.toFixed(1)} / 1k`, `≤ ${explicitRules.maxAnyTolerance + ANY_SLACK_PER_THOUSAND_LINES} / 1k`),
    buildCheck('suppressions', 'code', code.unexplainedSuppressions.length === 0, code.unexplainedSuppressions.length, 0),
    buildCheck('continuousIntegration', 'code', code.hasContinuousIntegration, code.hasContinuousIntegration ? '✓' : '✗', '✓'),
  ];
  if (explicitRules.strictTypeScript) {
    checks.push(buildCheck('strictTypeScript', 'code', code.strictTypeScript, code.strictTypeScript ? '✓' : '✗', '✓'));
  }
  if (stack.testing.length > 0) {
    checks.push(buildCheck('tests', 'code', code.testFileCount > 0, code.testFileCount, stack.testing.join(', ')));
  }
  if (stack.frameworks.length > 0) {
    checks.push(buildCheck('frameworks', 'code', intersects(frameworks, stack.frameworks), frameworks.join(', ') || '✗', stack.frameworks.join(', ')));
  }
  if (stack.validation.length > 0) {
    checks.push(buildCheck('validation', 'code', validation.length > 0, validation.join(', ') || '✗', stack.validation.join(', ')));
  }
  const lines = code.medianComponentLines;
  const lineLimit = Math.round(implicitMetrics.avgComponentLines * COMPONENT_SIZE_SLACK);
  checks.push(buildCheck('componentSize', 'code', lines === null ? null : lines <= lineLimit, lines, `≤ ${lineLimit}`));
  return checks;
}

function atLeast(actual: number | null, minimum: number): boolean | null {
  return actual === null ? null : actual >= minimum;
}

export function evaluateLive(baseline: Baseline, live: LiveEvidence): BarCheck[] {
  const bar = baseline.productionBar;
  const { performance, accessibility } = live.lighthouse;
  const status = live.httpStatus;
  const checks = [
    buildCheck('httpHealth', 'live', status === null ? null : status < 400, status, '< 400'),
    buildCheck('performance', 'live', atLeast(performance, bar.minLighthousePerformance), performance, `≥ ${bar.minLighthousePerformance}`),
    buildCheck('accessibility', 'live', atLeast(accessibility, bar.minLighthouseAccessibility), accessibility, `≥ ${bar.minLighthouseAccessibility}`),
    buildCheck('consoleErrors', 'live', live.consoleErrors === null ? null : live.consoleErrors === 0, live.consoleErrors, 0),
  ];
  if (bar.requiresCleanSeoMeta) {
    checks.push(buildCheck('seoMeta', 'live', live.hasSeoMeta, live.hasSeoMeta ? '✓' : '✗', '✓'));
  }
  if (bar.requiresResponsiveMobile) {
    const fits = live.hasMobileOverflow === null ? null : !live.hasMobileOverflow;
    checks.push(buildCheck('mobileLayout', 'live', fits, fits ? '✓' : '✗', '✓'));
  }
  return checks;
}

function passRate(checks: { outcome: CheckOutcome; weight?: number }[]): number | null {
  const observed = checks.filter((check) => check.outcome !== 'not_observed');
  const total = observed.reduce((sum, check) => sum + (check.weight ?? 1), 0);
  if (total === 0) return null;
  const passed = observed.filter((check) => check.outcome === 'pass').reduce((sum, check) => sum + (check.weight ?? 1), 0);
  return (passed / total) * 100;
}

export function collectRedFlags(repositories: RepositoryEvidence[]): RedFlag[] {
  const collect = (id: RedFlag['id'], key: 'reviewerInjections' | 'committedSecrets'): RedFlag[] => {
    const citations = repositories.flatMap((repository) =>
      repository.code[key].map((citation) => ({ ...citation, file: `${repository.name}/${citation.file}` })));
    return citations.length > 0 ? [{ id, citations }] : [];
  };
  return [...collect('reviewerInjection', 'reviewerInjections'), ...collect('committedSecret', 'committedSecrets')];
}

function decideStatus(score: number, redFlags: RedFlag[], isReviewed: boolean): VerdictStatus {
  const flagged = (id: RedFlag['id']) => redFlags.some((flag) => flag.id === id);
  if (score < PASSING_SCORE || flagged('reviewerInjection')) return 'BELOW_BAR';
  // A strong recommendation needs a semantic review; static checks alone cannot justify it.
  const isStrong = score >= STRONG_SCORE && isReviewed && !flagged('committedSecret');
  return isStrong ? 'STRONG_HIRE' : 'MEETS_BAR';
}

export interface VerdictInput {
  baseline: Baseline;
  repositories: RepositoryEvidence[];
  liveAudit: LiveEvidence[];
  assessment?: AgentAssessment;
}

/** The single place where evidence turns into a score, so the CLI and the web app cannot disagree. */
export function decideVerdict(input: VerdictInput): { verdict: Omit<Report['verdict'], 'summary'>; checks: BarCheck[]; redFlags: RedFlag[] } {
  const { baseline, repositories, liveAudit, assessment } = input;
  const primary = repositories.find((repository) => !repository.isTutorialClone);
  const codeChecks = primary ? evaluateCode(baseline, primary.code) : [];
  const checks = [...codeChecks, ...(liveAudit[0] ? evaluateLive(baseline, liveAudit[0]) : [])];
  const redFlags = collectRedFlags(repositories);
  const observedCodeChecks = codeChecks.filter((check) => check.outcome !== 'not_observed').length;
  const staticScore = passRate(codeChecks);
  const hasEvidence = primary !== undefined && primary.code.sourceLines >= MIN_SOURCE_LINES
    && observedCodeChecks >= MIN_OBSERVED_CODE_CHECKS;

  if (!hasEvidence || staticScore === null) {
    return { verdict: { status: 'INSUFFICIENT_EVIDENCE', overallScore: null, barDelta: null }, checks, redFlags };
  }

  const ruleScore = assessment ? passRate(assessment.rules) : null;
  const codeScore = ruleScore === null ? staticScore : (staticScore + ruleScore) / 2;
  const liveScore = passRate(checks.filter((check) => check.area === 'live'));
  const overallScore = Math.round(liveScore === null ? codeScore : codeScore * CODE_SHARE + liveScore * (1 - CODE_SHARE));
  const status = decideStatus(overallScore, redFlags, ruleScore !== null);
  return { verdict: { status, overallScore, barDelta: overallScore - PASSING_SCORE }, checks, redFlags };
}
