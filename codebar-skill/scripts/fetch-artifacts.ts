import { execFileSync } from 'node:child_process';
import { mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  analyzeSources, daysSince, listCandidateRepositories, looksLikeTutorial, parseGitHubUrl,
  type RepositoryEvidence, type RepositorySummary,
} from '../core/index.ts';
import { readSourceFiles } from './read-source-files.ts';

const REPOSITORIES_PER_CANDIDATE = 2;
export const CLONE_ROOT = join(tmpdir(), 'codebar-audit');

export function readGitHubToken(): string | undefined {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || undefined;
  } catch {
    return undefined;
  }
}

/** Clones as inert data: no symlinks, submodules, LFS downloads, prompts or non-HTTPS transports. */
async function cloneRepository(repository: RepositorySummary): Promise<string> {
  const { owner, repository: name } = parseGitHubUrl(repository.url);
  const destination = join(CLONE_ROOT, `${owner}__${name}`);
  await rm(destination, { recursive: true, force: true });
  await mkdir(CLONE_ROOT, { recursive: true });
  execFileSync('git', ['-c', 'core.symlinks=false', 'clone', '--quiet', '--depth', '1', '--no-recurse-submodules',
    '--', `https://github.com/${owner}/${name}.git`, destination], {
    stdio: 'pipe',
    timeout: 120_000,
    env: { ...process.env, GIT_LFS_SKIP_SMUDGE: '1', GIT_TERMINAL_PROMPT: '0', GIT_ALLOW_PROTOCOL: 'https' },
  });
  return destination;
}

export interface FetchedRepository {
  evidence: RepositoryEvidence;
  directory: string;
  homepage: string | null;
}

export async function fetchArtifacts(githubUrl: string): Promise<FetchedRepository[]> {
  const repositories = await listCandidateRepositories(parseGitHubUrl(githubUrl), REPOSITORIES_PER_CANDIDATE, readGitHubToken());
  const fetched: FetchedRepository[] = [];
  for (const repository of repositories) {
    const directory = await cloneRepository(repository);
    const files = await readSourceFiles(directory);
    const code = analyzeSources(files);
    const readme = files.find((file) => file.path.toLowerCase() === 'readme.md')?.content ?? '';
    fetched.push({
      directory,
      homepage: repository.homepage,
      evidence: {
        name: repository.name,
        url: repository.url,
        isTutorialClone: looksLikeTutorial(repository.name, readme, code.sourceLines),
        lastCommitDaysAgo: daysSince(repository.pushedAt),
        stars: repository.stars,
        code,
      },
    });
  }
  return fetched;
}
