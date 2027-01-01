#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import {
  buildReport, fetchProfileWebsite, findLeaks, findSites, MESSAGES, parseGitHubUrl, type AgentAssessment, type Baseline, type Candidate, type LiveEvidence,
  type Locale, type RepositoryEvidence, type Report,
} from '../core/index.ts';
import { extractBaseline } from './extract-baseline.ts';
import { fetchArtifacts, readGitHubToken } from './fetch-artifacts.ts';
import { parseResume } from './parse-resumes.ts';
import { renderLeaderboard, renderReport } from './render-report.ts';
import { auditLiveDeployment } from './run-live-audit.ts';
import { validateAssessment, validateDocument } from './validate.ts';

const USAGE = `codebar <command> [--repo <company repository>] [--lang en|ru|uk]

  baseline                      derive .codebar/baseline.json from the company repository
  check                         validate the baseline and scan it for private data
  audit <resume|github url>...  collect evidence and write reports (static review)
        [--live <url>]... [--no-live] [--name <name>]
  assess <slug> <assessment>    merge an agent's semantic review into a candidate's report
  leaderboard                   rebuild LEADERBOARD.md from all reports`;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    repo: { type: 'string', default: '.' },
    lang: { type: 'string', default: 'en' },
    live: { type: 'string', multiple: true },
    'no-live': { type: 'boolean', default: false },
    name: { type: 'string' },
  },
});

const repository = resolve(values.repo);
const workspace = join(repository, '.codebar');
const results = join(workspace, 'results');
const locale = (Object.hasOwn(MESSAGES, values.lang) ? values.lang : 'en') as Locale;

const readJson = async <T>(path: string): Promise<T> => JSON.parse(await readFile(path, 'utf8')) as T;
const writeJson = (path: string, value: unknown) => writeFile(path, `${JSON.stringify(value, null, 2)}\n`);

async function loadBaseline(): Promise<{ baseline: Baseline; fingerprint: string }> {
  const baseline = await readJson<Baseline>(join(workspace, 'baseline.json'));
  validateDocument('baseline', baseline);
  const fingerprint = createHash('sha256').update(JSON.stringify(baseline)).digest('hex').slice(0, 12);
  return { baseline, fingerprint };
}

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'candidate';
}

async function readCandidate(input: string): Promise<Candidate> {
  if (!/^(https:\/\/)?(www\.)?github\.com\//.test(input)) return parseResume(input);
  const name = input.replace(/\/$/, '').split('/').slice(3).join('/') || input;
  return { name, sourceFile: null, extractedLinks: { github: input, portfolio: null, deployments: [] } };
}

async function saveReport(slug: string, report: Report): Promise<void> {
  validateDocument('report', report);
  await writeJson(join(results, `${slug}.report.json`), report);
  await writeFile(join(results, `${slug}.md`), renderReport(report, locale));
}

async function writeLeaderboard(): Promise<void> {
  const names = (await readdir(results)).filter((name) => name.endsWith('.report.json'));
  const reports = await Promise.all(names.map((name) => readJson<Report>(join(results, name))));
  await writeFile(join(results, 'LEADERBOARD.md'), renderLeaderboard(reports, locale));
}

async function auditCandidate(input: string): Promise<void> {
  const { baseline, fingerprint } = await loadBaseline();
  const candidate = await readCandidate(input);
  if (values.name) candidate.name = values.name;
  const slug = slugify(candidate.name);
  const { github, repositories: linked = [] } = candidate.extractedLinks;
  const githubUrls = [...(github ? [github] : []), ...linked];
  const fetched = await fetchArtifacts(githubUrls, candidate.sourceFile !== null);
  const repositories: RepositoryEvidence[] = fetched.map((item) => item.evidence);
  const sites = values['no-live'] ? [] : findSites({
    given: values.live ?? [],
    links: candidate.extractedLinks,
    profileWebsite: github ? await fetchProfileWebsite(parseGitHubUrl(github).owner, readGitHubToken()).catch(() => null) : null,
    repositories: fetched,
  });
  const liveAudit: LiveEvidence[] = [];
  // One at a time: every audit drives its own browser on the same debugging port.
  for (const [index, { url, foundIn }] of sites.entries()) {
    liveAudit.push({ ...await auditLiveDeployment(url, join(results, 'screenshots', slug, String(index + 1))), foundIn });
  }

  await mkdir(join(workspace, 'candidates'), { recursive: true });
  await writeJson(join(workspace, 'candidates', `${slug}.evidence.json`), {
    candidate, repositories, liveAudit, clones: fetched.map((item) => item.directory),
  });
  const report = buildReport({ baseline, baselineFingerprint: fingerprint, candidate, repositories, liveAudit, locale });
  await mkdir(results, { recursive: true });
  await saveReport(slug, report);
  console.log(`${candidate.name}: ${report.verdict.status} ${report.verdict.overallScore ?? ''} → ${join(results, `${slug}.md`)}`);
}

async function mergeAssessment(slug: string, assessmentPath: string): Promise<void> {
  const { baseline, fingerprint } = await loadBaseline();
  const evidence = await readJson<{ candidate: Candidate; repositories: RepositoryEvidence[]; liveAudit: LiveEvidence[]; clones: string[] }>(
    join(workspace, 'candidates', `${slugify(slug)}.evidence.json`));
  const assessment = await readJson<AgentAssessment>(resolve(assessmentPath));
  await validateAssessment(assessment, evidence.clones);
  const report = buildReport({ ...evidence, baseline, baselineFingerprint: fingerprint, assessment, locale });
  await saveReport(slugify(slug), report);
  console.log(`${report.candidate.name}: ${report.verdict.status} ${report.verdict.overallScore ?? ''}`);
}

const [command, ...rest] = positionals;
try {
  if (command === 'baseline') {
    const { path } = await extractBaseline(repository);
    console.log(`Baseline written to ${path}. Review it before sharing.`);
  } else if (command === 'check') {
    const { baseline } = await loadBaseline();
    const leaks = findLeaks(baseline);
    for (const leak of leaks) console.error(`${leak.field}: possible ${leak.kind}`);
    if (leaks.length > 0) process.exitCode = 1;
    else console.log('Baseline is valid and no private data pattern was found. Still read it before sharing.');
  } else if (command === 'audit' && rest.length > 0) {
    for (const input of rest) await auditCandidate(input);
    await writeLeaderboard();
  } else if (command === 'assess' && rest.length === 2) {
    await mergeAssessment(rest[0], rest[1]);
    await writeLeaderboard();
  } else if (command === 'leaderboard') {
    await writeLeaderboard();
  } else {
    console.log(USAGE);
    process.exitCode = command ? 1 : 0;
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
