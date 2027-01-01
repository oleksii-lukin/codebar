import { rankRepositories, type RepositorySummary } from './repository-selection.ts';
import { isEvidencePath } from './source-analysis.ts';
import type { SourceFile } from './types.ts';

const API_ROOT = 'https://api.github.com';
const MAX_FILES = 80;
const MAX_FILE_BYTES = 200_000;

export interface GitHubTarget {
  owner: string;
  repository: string | null;
}

export type GitHubFailure = 'invalid_url' | 'not_found' | 'rate_limited' | 'unavailable';

export class GitHubError extends Error {
  reason: GitHubFailure;

  constructor(reason: GitHubFailure) {
    super(`GitHub: ${reason}`);
    this.reason = reason;
  }
}

/** Accepts only `https://github.com/<owner>[/<repository>]`, so nothing else ever reaches git or fetch. */
export function parseGitHubUrl(input: string): GitHubTarget {
  const match = /^(?:https:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))(?:\/([A-Za-z0-9._-]+?))?(?:\.git)?\/?$/.exec(input.trim());
  const repository = match?.[2] ?? null;
  if (!match || repository === '.' || repository === '..') throw new GitHubError('invalid_url');
  return { owner: match[1], repository };
}

async function requestJson(path: string, token?: string): Promise<any> {
  const response = await fetch(`${API_ROOT}${path}`, {
    headers: {
      accept: 'application/vnd.github+json',
      'user-agent': 'codebar-poc',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    signal: AbortSignal.timeout(15_000),
  });
  if (response.ok) return response.json();
  if (response.status === 404) throw new GitHubError('not_found');
  if (response.status === 403 || response.status === 429) throw new GitHubError('rate_limited');
  throw new GitHubError('unavailable');
}

function toSummary(data: any): RepositorySummary {
  return {
    name: data.name,
    fullName: data.full_name,
    url: data.html_url,
    homepage: data.homepage || null,
    isFork: data.fork,
    isArchived: data.archived,
    sizeKilobytes: data.size,
    stars: data.stargazers_count,
    pushedAt: data.pushed_at,
  };
}

/** The named repository, or the owner's best original ones when the URL points at a profile. */
export async function listCandidateRepositories(target: GitHubTarget, limit: number, token?: string): Promise<RepositorySummary[]> {
  if (target.repository) {
    return [toSummary(await requestJson(`/repos/${target.owner}/${target.repository}`, token))];
  }
  const repositories = await requestJson(`/users/${target.owner}/repos?sort=pushed&per_page=100`, token);
  return rankRepositories(repositories.map(toSummary)).slice(0, limit);
}

/** The "website" field of a GitHub profile. */
export async function fetchProfileWebsite(owner: string, token?: string): Promise<string | null> {
  return (await requestJson(`/users/${owner}`, token)).blog || null;
}

/**
 * Repositories behind a candidate's links: the ones linked directly, topped up with the best original ones
 * of each linked profile. With `isLenient` a dead link is skipped, as in an outdated resume.
 */
export async function selectRepositories(urls: string[], limit: number, token?: string, isLenient = false): Promise<RepositorySummary[]> {
  const targets = urls.map(parseGitHubUrl);
  const profiles = targets.filter((target) => target.repository === null);
  const owners = new Set(profiles.map((target) => target.owner.toLowerCase()));
  // Someone else's repository next to a profile link is a reference, not the candidate's work.
  const linked = targets.filter((target) => target.repository !== null
    && (owners.size === 0 || owners.has(target.owner.toLowerCase())));
  const found = new Map<string, RepositorySummary>();
  for (const target of [...linked, ...profiles]) {
    if (found.size >= limit) break;
    try {
      for (const repository of await listCandidateRepositories(target, limit, token)) {
        if (found.size < limit) found.set(repository.fullName.toLowerCase(), repository);
      }
    } catch (error) {
      const isDeadLink = error instanceof GitHubError && error.reason === 'not_found';
      if (!isLenient || !isDeadLink) throw error;
    }
  }
  return [...found.values()];
}

function sampleEvenly<T>(items: T[], limit: number): T[] {
  if (items.length <= limit) return items;
  return Array.from({ length: limit }, (_, index) => items[Math.floor((index * items.length) / limit)]);
}

/** Downloads a bounded snapshot: all manifests and configs, then an even sample of source files. */
export async function fetchRepositoryFiles(repository: RepositorySummary, token?: string): Promise<SourceFile[]> {
  const tree = await requestJson(`/repos/${repository.fullName}/git/trees/HEAD?recursive=1`, token);
  const blobs = (tree.tree as { path: string; type: string; size: number }[])
    .filter((entry) => entry.type === 'blob' && entry.size <= MAX_FILE_BYTES && isEvidencePath(entry.path));
  const isConfig = (path: string) => /\.(json|md|ya?ml)$|(^|\/)\.env/i.test(path);
  const configs = blobs.filter((blob) => isConfig(blob.path)).slice(0, 20);
  const sources = sampleEvenly(blobs.filter((blob) => !isConfig(blob.path)), MAX_FILES - configs.length);

  const downloads = [...configs, ...sources].map(async ({ path }) => {
    const encoded = path.split('/').map(encodeURIComponent).join('/');
    const response = await fetch(`https://raw.githubusercontent.com/${repository.fullName}/HEAD/${encoded}`, {
      signal: AbortSignal.timeout(15_000),
    });
    return response.ok ? { path, content: await response.text() } : null;
  });
  return (await Promise.all(downloads)).filter((file) => file !== null);
}
