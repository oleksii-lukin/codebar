export interface RepositorySummary {
  name: string;
  fullName: string;
  url: string;
  homepage: string | null;
  isFork: boolean;
  isArchived: boolean;
  sizeKilobytes: number;
  stars: number;
  pushedAt: string;
}

import { analyzeSources } from './source-analysis.ts';
import type { RepositoryEvidence, SourceFile } from './types.ts';

export function readReadme(files: SourceFile[]): string {
  return files.find((file) => file.path.toLowerCase() === 'readme.md')?.content ?? '';
}

export function toRepositoryEvidence(repository: RepositorySummary, files: SourceFile[]): RepositoryEvidence {
  const code = analyzeSources(files);
  return {
    name: repository.name,
    url: repository.url,
    isTutorialClone: looksLikeTutorial(repository.name, readReadme(files), code.sourceLines),
    lastCommitDaysAgo: daysSince(repository.pushedAt),
    stars: repository.stars,
    code,
  };
}

const TUTORIAL_NAME = /(todo|to-do|weather|calculator|tic-?tac-?toe|counter-app|-clone\b|tutorial|^learn-|-course\b|bootcamp|homework|exercises?)/i;
const SUBSTANTIAL_LINES = 1500;
const STARTER_LINES = 300;

export function looksLikeTutorial(name: string, readme: string, sourceLines: number): boolean {
  if (TUTORIAL_NAME.test(name) && sourceLines < SUBSTANTIAL_LINES) return true;
  return /bootstrapped with \[?`?create-(next|react)-app/i.test(readme) && sourceLines < STARTER_LINES;
}

/** Original, non-empty repositories, most recently pushed first; tutorial-looking names go last. */
export function rankRepositories(repositories: RepositorySummary[]): RepositorySummary[] {
  return repositories
    .filter((repository) => !repository.isFork && !repository.isArchived && repository.sizeKilobytes > 0)
    .sort((left, right) =>
      Number(TUTORIAL_NAME.test(left.name)) - Number(TUTORIAL_NAME.test(right.name))
      || right.pushedAt.localeCompare(left.pushedAt));
}

export function daysSince(isoDate: string, now: Date = new Date()): number {
  return Math.max(0, Math.floor((now.getTime() - new Date(isoDate).getTime()) / 86_400_000));
}
