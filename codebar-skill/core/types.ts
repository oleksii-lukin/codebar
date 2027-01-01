export type Locale = 'en' | 'ru' | 'uk';

export interface SourceFile {
  path: string;
  content: string;
}

export interface Baseline {
  $schema: string;
  version: '1.0.0';
  generatedAt: string;
  stack: {
    primaryLanguage: string;
    frameworks: string[];
    testing: string[];
    stateManagement: string[];
    validation: string[];
  };
  explicitRules: {
    sources: string[];
    strictTypeScript: boolean;
    maxAnyTolerance: number;
    requiredPatterns: string[];
    forbiddenPatterns: string[];
  };
  implicitMetrics: {
    avgComponentLines: number;
    testCoverageTarget: string;
    errorHandlingStyle: string;
    gitDiscipline: string;
  };
  productionBar: {
    minLighthousePerformance: number;
    minLighthouseAccessibility: number;
    requiresResponsiveMobile: boolean;
    requiresCleanSeoMeta: boolean;
  };
  customReviewerPrompt: string;
}

export interface CodeEvidence {
  primaryLanguage: string;
  sourceFileCount: number;
  sourceLines: number;
  strictTypeScript: boolean | null;
  anyCount: number;
  anyLocations: Citation[];
  unexplainedSuppressions: Citation[];
  testFileCount: number;
  hasContinuousIntegration: boolean;
  dependencies: string[];
  medianComponentLines: number | null;
  largestFile: { path: string; lines: number } | null;
  committedSecrets: Citation[];
  reviewerInjections: Citation[];
}

export interface Citation {
  file: string;
  line: number;
}

/** Where a site address came from, so a reader can tell the candidate's own link from a guess. */
export type SiteOrigin = 'given' | 'resume' | 'profile' | 'repository' | 'readme';

export interface LiveEvidence {
  url: string;
  foundIn?: SiteOrigin;
  source: 'pagespeed' | 'browser';
  httpStatus: number | null;
  lighthouse: {
    performance: number | null;
    accessibility: number | null;
    bestPractices: number | null;
    seo: number | null;
  };
  consoleErrors: number | null;
  hasSeoMeta: boolean | null;
  hasMobileOverflow: boolean | null;
  screenshots: string[];
  error: string | null;
}

export interface RepositoryEvidence {
  name: string;
  url: string;
  isTutorialClone: boolean;
  lastCommitDaysAgo: number;
  stars: number;
  code: CodeEvidence;
}

export type CheckId =
  | 'language'
  | 'strictTypeScript'
  | 'anyUsage'
  | 'suppressions'
  | 'tests'
  | 'frameworks'
  | 'validation'
  | 'componentSize'
  | 'continuousIntegration'
  | 'httpHealth'
  | 'performance'
  | 'accessibility'
  | 'seoMeta'
  | 'mobileLayout'
  | 'consoleErrors';

export type CheckOutcome = 'pass' | 'fail' | 'not_observed';

export interface BarCheck {
  id: CheckId;
  area: 'code' | 'live';
  outcome: CheckOutcome;
  weight: number;
  actual: string;
  expected: string;
}

export type RedFlagId = 'reviewerInjection' | 'committedSecret';

export interface RedFlag {
  id: RedFlagId;
  citations: Citation[];
}

export type VerdictStatus = 'STRONG_HIRE' | 'MEETS_BAR' | 'BELOW_BAR' | 'INSUFFICIENT_EVIDENCE';

/** Semantic review written by the agent; the CLI only accepts citations that exist in the cloned code. */
export interface AgentAssessment {
  rules: { rule: string; outcome: CheckOutcome; note: string; citation?: Citation }[];
  proofSnippets: (Citation & { note: string })[];
  interviewQuestions: string[];
  summary: string;
}

export interface Candidate {
  name: string;
  sourceFile: string | null;
  extractedLinks: {
    github: string | null;
    portfolio: string | null;
    deployments: string[];
    /** Links to particular repositories, as opposed to the profile. */
    repositories?: string[];
  };
}

export interface Report {
  $schema: string;
  generatedAt: string;
  baselineFingerprint: string;
  reviewMode: 'static' | 'agent-reviewed';
  candidate: Candidate;
  verdict: {
    status: VerdictStatus;
    overallScore: number | null;
    barDelta: number | null;
    summary: string;
  };
  checks: BarCheck[];
  redFlags: RedFlag[];
  codeAudit: { analyzedRepos: RepositoryEvidence[]; proofSnippets: AgentAssessment['proofSnippets'] };
  liveAudit: LiveEvidence[];
  interviewQuestions: string[];
}
