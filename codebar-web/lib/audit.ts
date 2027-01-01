import { createHash } from 'node:crypto';
import {
  analyzeSources, buildReport, daysSince, fetchRepositoryFiles, listCandidateRepositories, looksLikeTutorial,
  parseGitHubUrl, type Baseline, type LiveEvidence, type Report, type RepositoryEvidence,
} from '@codebar/skill/core';

const PAGESPEED_ENDPOINT = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];

/** PageSpeed fetches the URL from Google's network, so this server never browses a visitor-supplied address. */
async function measureWithPageSpeed(url: string): Promise<LiveEvidence> {
  const evidence: LiveEvidence = {
    url, source: 'pagespeed', httpStatus: null,
    lighthouse: { performance: null, accessibility: null, bestPractices: null, seo: null },
    consoleErrors: null, hasSeoMeta: null, hasMobileOverflow: null, screenshots: [], error: null,
  };
  const query = new URLSearchParams({ url, strategy: 'mobile' });
  for (const category of CATEGORIES) query.append('category', category);
  if (process.env.PAGESPEED_API_KEY) query.set('key', process.env.PAGESPEED_API_KEY);

  try {
    const response = await fetch(`${PAGESPEED_ENDPOINT}?${query}`, { signal: AbortSignal.timeout(60_000) });
    if (!response.ok) return { ...evidence, error: `PageSpeed Insights: HTTP ${response.status}` };
    const { lighthouseResult } = await response.json();
    const score = (key: string) => {
      const value = lighthouseResult.categories[key]?.score;
      return typeof value === 'number' ? Math.round(value * 100) : null;
    };
    const audits = lighthouseResult.audits;
    const screenshot: string | undefined = audits['final-screenshot']?.details?.data;
    return {
      ...evidence,
      lighthouse: { performance: score('performance'), accessibility: score('accessibility'), bestPractices: score('best-practices'), seo: score('seo') },
      consoleErrors: audits['errors-in-console']?.details?.items?.length ?? null,
      hasSeoMeta: audits['document-title']?.score === 1 && audits['meta-description']?.score === 1,
      screenshots: screenshot?.startsWith('data:image/') ? [screenshot] : [],
    };
  } catch {
    return { ...evidence, error: 'PageSpeed Insights did not answer in time' };
  }
}

function toWebUrl(input: string | null | undefined): string | null {
  if (!input || !URL.canParse(input)) return null;
  const url = new URL(input);
  return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
}

export async function auditPublicProfile(githubUrl: string, liveUrl: string | undefined, baseline: Baseline): Promise<Report> {
  const target = parseGitHubUrl(githubUrl);
  const token = process.env.GITHUB_TOKEN || undefined;
  const repositories = await listCandidateRepositories(target, 2, token);
  const evidence: RepositoryEvidence[] = await Promise.all(repositories.map(async (repository) => {
    const files = await fetchRepositoryFiles(repository, token);
    const code = analyzeSources(files);
    const readme = files.find((file) => file.path.toLowerCase() === 'readme.md')?.content ?? '';
    return {
      name: repository.name,
      url: repository.url,
      isTutorialClone: looksLikeTutorial(repository.name, readme, code.sourceLines),
      lastCommitDaysAgo: daysSince(repository.pushedAt),
      stars: repository.stars,
      code,
    };
  }));
  const deployment = toWebUrl(liveUrl) ?? toWebUrl(repositories.find((repository) => repository.homepage)?.homepage);

  const report = buildReport({
    baseline,
    baselineFingerprint: createHash('sha256').update(JSON.stringify(baseline)).digest('hex').slice(0, 12),
    candidate: {
      name: target.repository ? `${target.owner}/${target.repository}` : target.owner,
      sourceFile: null,
      extractedLinks: { github: `https://github.com/${target.owner}`, portfolio: null, deployments: deployment ? [deployment] : [] },
    },
    repositories: evidence,
    liveAudit: deployment ? [await measureWithPageSpeed(deployment)] : [],
  });
  return hideSecretLocations(report);
}

/** A shareable report must not point strangers at the exact line holding someone's leaked secret. */
function hideSecretLocations(report: Report): Report {
  return {
    ...report,
    redFlags: report.redFlags.map((flag) => (flag.id === 'committedSecret' ? { ...flag, citations: [] } : flag)),
    codeAudit: {
      ...report.codeAudit,
      analyzedRepos: report.codeAudit.analyzedRepos.map((repository) => ({ ...repository, code: { ...repository.code, committedSecrets: [] } })),
    },
  };
}
