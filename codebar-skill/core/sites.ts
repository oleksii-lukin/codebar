import { cleanUrl, extractLinks, isSiteUrl, toUrl } from './links.ts';
import type { Candidate, SiteOrigin } from './types.ts';

export const SITE_LIMIT = 3;

export interface FoundSite {
  url: string;
  foundIn: SiteOrigin;
}

export interface SiteSources {
  given: string[];
  links: Candidate['extractedLinks'];
  profileWebsite: string | null;
  repositories: { homepage: string | null; readme: string }[];
}

/**
 * The candidate's live sites, most trustworthy source first. A resume's custom domain comes last because it
 * is often an employer's site; READMEs count only for known hosting, because they link to docs and tools.
 */
export function findSites({ given, links, profileWebsite, repositories }: SiteSources, limit = SITE_LIMIT): FoundSite[] {
  const candidates: [SiteOrigin, (string | null)[]][] = [
    ['given', given],
    ['resume', links.deployments],
    ['repository', repositories.map((repository) => repository.homepage)],
    ['profile', [profileWebsite]],
    ['readme', repositories.flatMap((repository) => extractLinks(repository.readme).deployments)],
    ['resume', [links.portfolio]],
  ];
  const found = new Map<string, FoundSite>();
  for (const [foundIn, addresses] of candidates) {
    for (const address of addresses) {
      const url = address ? toUrl(address.trim()) : null;
      if (url && isSiteUrl(url) && !found.has(cleanUrl(url))) found.set(cleanUrl(url), { url: cleanUrl(url), foundIn });
    }
  }
  return [...found.values()].slice(0, limit);
}
