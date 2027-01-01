import { createHash } from 'node:crypto';
import {
  buildReport, fetchProfileWebsite, fetchRepositoryFiles, findSites, parseGitHubUrl, readReadme, selectRepositories,
  toRepositoryEvidence, type Baseline, type Candidate, type FoundSite, type LiveEvidence, type Report,
} from '@codebar/skill/core';

const REPOSITORY_LIMIT = 3;
const PAGESPEED_ENDPOINT = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];

/** PageSpeed fetches the URL from Google's network, so this server never browses a visitor-supplied address. */
async function measureWithPageSpeed({ url, foundIn }: FoundSite): Promise<LiveEvidence> {
  const evidence: LiveEvidence = {
    url, foundIn, source: 'pagespeed', httpStatus: null,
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
    return { ...evidence, error: 'PageSpeed Insights: timeout' };
  }
}

export interface AuditRequest {
  /** Null to name the candidate after the first GitHub link. */
  name: string | null;
  links: Candidate['extractedLinks'];
  givenSites: string[];
  /** A resume may hold dead links, which must not fail the whole audit. */
  isFromResume: boolean;
  baseline: Baseline;
}

export async function auditCandidate({ name, links, givenSites, isFromResume, baseline }: AuditRequest): Promise<Report> {
  const { github, repositories: linked = [] } = links;
  const token = process.env.GITHUB_TOKEN || undefined;
  const githubUrls = [...(github ? [github] : []), ...linked];
  const selected = await selectRepositories(githubUrls, REPOSITORY_LIMIT, token, isFromResume);
  const repositories = await Promise.all(selected.map(async (repository) => {
    const files = await fetchRepositoryFiles(repository, token);
    return { homepage: repository.homepage, readme: readReadme(files), evidence: toRepositoryEvidence(repository, files) };
  }));
  const target = github ? parseGitHubUrl(github) : null;
  // The profile website is a bonus source: failing to read it must not cost the audit.
  const profileWebsite = target ? await fetchProfileWebsite(target.owner, token).catch(() => null) : null;
  const sites = findSites({ given: givenSites, links, profileWebsite, repositories });
  const linkedName = target && (target.repository ? `${target.owner}/${target.repository}` : target.owner);

  const report = buildReport({
    baseline,
    baselineFingerprint: createHash('sha256').update(JSON.stringify(baseline)).digest('hex').slice(0, 12),
    // No file name: it often carries personal data and the report is shareable.
    candidate: { name: name ?? linkedName ?? new URL(sites[0].url).host, sourceFile: null, extractedLinks: links },
    repositories: repositories.map((repository) => repository.evidence),
    liveAudit: await Promise.all(sites.map(measureWithPageSpeed)),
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
