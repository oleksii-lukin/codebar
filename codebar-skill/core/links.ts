import type { Candidate } from './types.ts';

const URL_PATTERN = /\b(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s<>()"'|,]*)?/gi;
const DEPLOYMENT_HOST = /\.(vercel\.app|netlify\.app|github\.io|pages\.dev|onrender\.com|fly\.dev|web\.app|herokuapp\.com|up\.railway\.app)$/i;
const GITHUB_HOST = /^(www\.)?github\.com$/i;
const IGNORED_HOST = /(^|\.)(linkedin\.com|djinni\.co|t\.me|telegram\.me|facebook\.com|instagram\.com|twitter\.com|x\.com|google\.com)$/i;

/** A web address written with or without a scheme, or null. */
export function toUrl(raw: string): URL | null {
  const trimmed = raw.replace(/[.;:]+$/, '');
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return URL.canParse(withScheme) ? new URL(withScheme) : null;
}

/** Bare domains count only with a path or a known hosting suffix, so "Node.js" is not read as a link. */
export function extractLinks(text: string, annotatedUrls: string[] = []): Candidate['extractedLinks'] {
  const emailsRemoved = text.replace(/\S+@\S+/g, ' ');
  const written = (emailsRemoved.match(URL_PATTERN) ?? []).filter(
    (raw) => /^https?:\/\//i.test(raw) || raw.includes('/') || /\.(app|io|dev)$/i.test(raw));
  const urls = [...annotatedUrls.filter((raw) => /^https?:\/\//i.test(raw)), ...written]
    .map(toUrl)
    .filter((url) => url !== null)
    .filter((url) => !IGNORED_HOST.test(url.hostname));
  const isGitHub = (url: URL) => GITHUB_HOST.test(url.hostname);
  // Keeps owner and repository only, so `/tree/main` and the like still name the repository.
  const github = [...new Set(urls.filter(isGitHub)
    .map((url) => url.pathname.split('/').filter(Boolean).slice(0, 2).join('/'))
    .filter(Boolean))];
  const profile = github.find((path) => !path.includes('/')) ?? github[0];
  const deployments = [...new Set(urls.filter((url) => DEPLOYMENT_HOST.test(url.hostname)).map(cleanUrl))];
  const portfolio = urls.find((url) => !isGitHub(url) && !DEPLOYMENT_HOST.test(url.hostname));

  return {
    github: profile ? `https://github.com/${profile}` : null,
    portfolio: portfolio ? cleanUrl(portfolio) : null,
    deployments,
    repositories: github.filter((path) => path.includes('/')).map((path) => `https://github.com/${path}`),
  };
}

export function cleanUrl(url: URL): string {
  return url.href.replace(/\/$/, '');
}

/** An address that can hold the candidate's own work: not a social network and not GitHub itself. */
export function isSiteUrl(url: URL): boolean {
  return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password
    && !IGNORED_HOST.test(url.hostname) && !GITHUB_HOST.test(url.hostname);
}
