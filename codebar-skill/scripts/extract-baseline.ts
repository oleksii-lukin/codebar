import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  analyzeSources, BASELINE_SCHEMA_URL, detectStack, findLeaks, type Baseline, type SourceFile,
} from '../core/index.ts';
import { readSourceFiles } from './read-source-files.ts';

const RULE_FILES = [
  '.cursorrules', 'CLAUDE.md', 'AGENTS.md', '.github/copilot-instructions.md', 'tsconfig.json', 'biome.json',
  'eslint.config.js', 'eslint.config.mjs', '.eslintrc.json', '.eslintrc.js',
];
const DEFAULT_COMPONENT_LINES = 150;

function readGitDiscipline(repository: string): string {
  try {
    // execFile with an argument array: the repository path is never interpreted by a shell.
    const log = execFileSync('git', ['-C', repository, 'log', '-n', '20', '--no-merges', '--format=%x00%s', '--shortstat'], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
    });
    const commits = log.split('\0').slice(1);
    if (commits.length === 0) return 'unknown';
    const conventional = commits.filter((commit) => /^(feat|fix|chore|docs|refactor|test|ci|build|perf|revert)(\(.+\))?!?:/.test(commit)).length;
    const sizes = commits
      .map((commit) => Number(/(\d+) insertion/.exec(commit)?.[1] ?? 0) + Number(/(\d+) deletion/.exec(commit)?.[1] ?? 0))
      .sort((left, right) => left - right);
    return `${Math.round((conventional / commits.length) * 100)}% conventional commits, median ${sizes[Math.floor(sizes.length / 2)]} changed lines`;
  } catch {
    return 'unknown';
  }
}

/** Only measured numbers and catalog names go into the baseline; no text is copied from the repository. */
export function deriveBaseline(files: SourceFile[], ruleSources: string[], gitDiscipline: string): Baseline {
  const code = analyzeSources(files);
  const anyPerThousandLines = Math.round((code.anyCount * 1000) / Math.max(code.sourceLines, 1));
  return {
    $schema: BASELINE_SCHEMA_URL,
    version: '1.0.0',
    generatedAt: new Date().toISOString(),
    stack: {
      primaryLanguage: code.primaryLanguage,
      frameworks: detectStack('frameworks', code.dependencies),
      testing: detectStack('testing', code.dependencies),
      stateManagement: detectStack('stateManagement', code.dependencies),
      validation: detectStack('validation', code.dependencies),
    },
    explicitRules: {
      sources: ruleSources,
      strictTypeScript: code.strictTypeScript === true,
      maxAnyTolerance: anyPerThousandLines,
      requiredPatterns: [],
      forbiddenPatterns: [],
    },
    implicitMetrics: {
      avgComponentLines: code.medianComponentLines ?? DEFAULT_COMPONENT_LINES,
      testCoverageTarget: code.testFileCount > 0 ? 'tests-present' : 'none-observed',
      errorHandlingStyle: 'unspecified',
      gitDiscipline,
    },
    productionBar: {
      minLighthousePerformance: 85,
      minLighthouseAccessibility: 90,
      requiresResponsiveMobile: true,
      requiresCleanSeoMeta: true,
    },
    customReviewerPrompt: '',
  };
}

export async function extractBaseline(repository: string): Promise<{ baseline: Baseline; path: string }> {
  const files = await readSourceFiles(repository);
  const ruleSources = RULE_FILES.filter((name) => existsSync(join(repository, name)));
  const baseline = deriveBaseline(files, ruleSources, readGitDiscipline(repository));
  const leaks = findLeaks(baseline);
  if (leaks.length > 0) throw new Error(`Baseline not written, private data suspected in: ${leaks.map((leak) => leak.field).join(', ')}`);

  const directory = join(repository, '.codebar');
  await mkdir(directory, { recursive: true });
  const path = join(directory, 'baseline.json');
  await writeFile(path, `${JSON.stringify(baseline, null, 2)}\n`);
  return { baseline, path };
}
