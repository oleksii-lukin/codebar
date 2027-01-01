import type { Candidate } from './types.ts';

const URL_PATTERN = /\b(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s<>()"'|,]*)?/gi;
const DEPLOYMENT_HOST = /\.(vercel\.app|netlify\.app|github\.io|pages\.dev|onrender\.com|fly\.dev|web\.app|herokuapp\.com|up\.railway\.app)$/i;
const IGNORED_HOST = /(^|\.)(linkedin\.com|djinni\.co|t\.me|telegram\.me|facebook\.com|instagram\.com|twitter\.com|x\.com|google\.com)$/i;

function toUrl(raw: string): URL | null {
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
  const clean = (url: URL) => url.href.replace(/\/$/, '');
  const isGitHub = (url: URL) => /^(www\.)?github\.com$/i.test(url.hostname);
  const profile = urls.find((url) => isGitHub(url) && url.pathname.length > 1);
  const deployments = [...new Set(urls.filter((url) => DEPLOYMENT_HOST.test(url.hostname)).map(clean))];
  const portfolio = urls.find((url) => !isGitHub(url) && !DEPLOYMENT_HOST.test(url.hostname));

  return {
    github: profile ? clean(profile) : null,
    portfolio: portfolio ? clean(portfolio) : null,
    deployments,
  };
}
