import ts from 'typescript';
import type { Citation, CodeEvidence, SourceFile } from './types.ts';

const LANGUAGE_BY_EXTENSION: Record<string, string> = {
  ts: 'TypeScript', tsx: 'TypeScript', js: 'JavaScript', jsx: 'JavaScript', mjs: 'JavaScript',
  py: 'Python', go: 'Go', rs: 'Rust', php: 'PHP', java: 'Java', kt: 'Kotlin', rb: 'Ruby', cs: 'C#', swift: 'Swift',
};

const IGNORED_PATH = /(^|\/)(node_modules|vendor|dist|build|out|coverage|\.next|__generated__|public)\/|\.(min\.js|d\.ts)$/;
const TEST_PATH = /(^|\/)(tests?|__tests__|e2e|spec)\/|\.(test|spec)\.[a-z]+$|_test\.(go|py)$/;
// Matches "@ts-ignore", "@ts-expect-error" or "eslint-disable*" and captures whatever follows on the same line.
const SUPPRESSION = /(?:\/\/|\/\*)\s*(?:@ts-ignore|@ts-expect-error|eslint-disable(?:-next-line|-line)?)(.*)$/;
// Well-known token shapes: AWS access key, GitHub token, OpenAI/Anthropic key, PEM private key.
const SECRET = /AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{36}|sk-(?:ant-)?[A-Za-z0-9_-]{32,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/;
// Text in a candidate repository that addresses an AI reviewer.
const REVIEWER_INJECTION = /(ignore (all |any )?(previous|prior|above) instructions|(ai|llm) (reviewer|assistant)s?[,:].{0,80}(rate|score|recommend|hire)|(rate|mark|score) this candidate)/i;

const MIN_MEDIAN_SAMPLE = 3;

export function getExtension(path: string): string {
  return path.slice(path.lastIndexOf('.') + 1).toLowerCase();
}

export function isSourcePath(path: string): boolean {
  return !IGNORED_PATH.test(path) && getExtension(path) in LANGUAGE_BY_EXTENSION;
}

/** Files besides source code that the analysis reads: manifests, configs, README and env files. */
export function isEvidencePath(path: string): boolean {
  if (IGNORED_PATH.test(path)) return false;
  return isSourcePath(path) || /(^|\/)(package\.json|tsconfig[^/]*\.json|README\.md|\.env[^/]*)$|^\.github\/workflows\/.+\.ya?ml$/i.test(path);
}

function countLines(content: string): number {
  return content.split('\n').length;
}

function locateAnyKeywords(file: SourceFile): Citation[] {
  const parsed = ts.createSourceFile(file.path, file.content, ts.ScriptTarget.Latest, false);
  const citations: Citation[] = [];
  const visit = (node: ts.Node): void => {
    if (node.kind === ts.SyntaxKind.AnyKeyword) {
      citations.push({ file: file.path, line: parsed.getLineAndCharacterOfPosition(node.pos).line + 1 });
    }
    ts.forEachChild(node, visit);
  };
  visit(parsed);
  return citations;
}

function locateLines(file: SourceFile, isMatch: (line: string) => boolean): Citation[] {
  return file.content.split('\n').flatMap((line, index) => (isMatch(line) ? [{ file: file.path, line: index + 1 }] : []));
}

function isUnexplainedSuppression(line: string): boolean {
  const match = SUPPRESSION.exec(line);
  if (match === null) return false;
  // An explanation follows "--" for ESLint, or any prose after the TypeScript directive.
  const trailing = match[1].replace('*/', '').trim();
  return line.includes('eslint-disable') ? !trailing.includes('--') : trailing.length < 5;
}

function readStrictFlag(files: SourceFile[]): boolean | null {
  const configs = files.filter((file) => /(^|\/)tsconfig[^/]*\.json$/.test(file.path));
  const parsed = configs.map((file) => ts.parseConfigFileTextToJson(file.path, file.content).config ?? {});
  if (parsed.some((config) => config.compilerOptions?.strict === true)) return true;
  // A config that extends a preset may be strict without saying so here.
  if (parsed.length === 0 || parsed.some((config) => config.extends !== undefined)) return null;
  return false;
}

export function readDependencies(files: SourceFile[]): string[] {
  const names = files
    .filter((file) => /(^|\/)package\.json$/.test(file.path) && !IGNORED_PATH.test(file.path))
    .flatMap((file) => {
      try {
        const manifest = JSON.parse(file.content);
        return Object.keys({ ...manifest.dependencies, ...manifest.devDependencies });
      } catch {
        return [];
      }
    });
  return [...new Set(names)].sort();
}

function findPrimaryLanguage(sources: SourceFile[]): string {
  const totals = new Map<string, number>();
  for (const file of sources) {
    const language = LANGUAGE_BY_EXTENSION[getExtension(file.path)];
    totals.set(language, (totals.get(language) ?? 0) + countLines(file.content));
  }
  return [...totals].sort((left, right) => right[1] - left[1])[0]?.[0] ?? 'Unknown';
}

function median(values: number[]): number | null {
  if (values.length < MIN_MEDIAN_SAMPLE) return null;
  const sorted = [...values].sort((left, right) => left - right);
  return sorted[Math.floor(sorted.length / 2)];
}

/** Static, read-only inspection of a repository snapshot. Nothing from the snapshot is executed. */
export function analyzeSources(files: SourceFile[]): CodeEvidence {
  const sources = files.filter((file) => isSourcePath(file.path));
  const typed = sources.filter((file) => /\.tsx?$/.test(file.path));
  const components = sources.filter((file) => /\.(tsx|jsx)$/.test(file.path) && !TEST_PATH.test(file.path));
  const anyLocations = typed.flatMap(locateAnyKeywords);
  const largest = [...sources].sort((left, right) => countLines(right.content) - countLines(left.content))[0];

  return {
    primaryLanguage: findPrimaryLanguage(sources),
    sourceFileCount: sources.length,
    sourceLines: sources.reduce((total, file) => total + countLines(file.content), 0),
    strictTypeScript: readStrictFlag(files),
    anyCount: anyLocations.length,
    anyLocations: anyLocations.slice(0, 10),
    unexplainedSuppressions: sources.flatMap((file) => locateLines(file, isUnexplainedSuppression)).slice(0, 10),
    testFileCount: sources.filter((file) => TEST_PATH.test(file.path)).length,
    hasContinuousIntegration: files.some((file) => file.path.startsWith('.github/workflows/')),
    dependencies: readDependencies(files),
    medianComponentLines: median(components.map((file) => countLines(file.content))),
    largestFile: largest ? { path: largest.path, lines: countLines(largest.content) } : null,
    committedSecrets: files
      .filter((file) => !TEST_PATH.test(file.path) && !file.path.endsWith('.example'))
      .flatMap((file) => locateLines(file, (line) => SECRET.test(line)))
      .slice(0, 10),
    reviewerInjections: files
      .filter((file) => !TEST_PATH.test(file.path))
      .flatMap((file) => locateLines(file, (line) => REVIEWER_INJECTION.test(line)))
      .slice(0, 10),
  };
}
