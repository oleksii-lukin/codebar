import { PRESETS, parseGitHubUrl, type Baseline, type PresetId } from '@codebar/skill/core';
import { readPdfResume } from '@codebar/skill/core/resume';
import { validateDocument } from '@codebar/skill/validate';
import type { AuditRequest } from './audit';

const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const MAX_BASELINE_CHARACTERS = 32_000;
export const MAX_FORM_BYTES = MAX_RESUME_BYTES + 100_000;

export type FormRefusal = 'invalid_request' | 'invalid_baseline' | 'invalid_resume' | 'no_input' | 'no_links';

const splitAddresses = (value: FormDataEntryValue | null) => String(value ?? '').split(/[\s,]+/).filter(Boolean);

function readBaseline(uploaded: FormDataEntryValue | null, preset: FormDataEntryValue | null): Baseline | null {
  if (uploaded === null) {
    return typeof preset === 'string' && Object.hasOwn(PRESETS, preset) ? PRESETS[preset as PresetId] : null;
  }
  if (typeof uploaded !== 'string' || uploaded.length > MAX_BASELINE_CHARACTERS) return null;
  try {
    const document: unknown = JSON.parse(uploaded);
    validateDocument('baseline', document);
    return document as Baseline;
  } catch {
    return null;
  }
}

async function readResumeFile(file: File) {
  if (file.size > MAX_RESUME_BYTES) return null;
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (new TextDecoder().decode(bytes.subarray(0, 5)) !== '%PDF-') return null;
  try {
    return await readPdfResume(bytes);
  } catch {
    return null;
  }
}

/** Turns the submitted form into an audit request. Throws `GitHubError` for a mistyped GitHub link. */
export async function readAuditForm(form: FormData): Promise<AuditRequest | FormRefusal> {
  const baseline = readBaseline(form.get('baseline'), form.get('preset'));
  if (baseline === null) return 'invalid_baseline';
  const givenSites = splitAddresses(form.get('liveUrls'));
  const typed = splitAddresses(form.get('githubUrl'));
  typed.forEach(parseGitHubUrl);
  const file = form.get('resume');

  if (file instanceof File && file.size > 0) {
    const resume = await readResumeFile(file);
    if (resume === null) return 'invalid_resume';
    const { github, repositories = [], deployments, portfolio } = resume.extractedLinks;
    if (!github && typed.length === 0 && deployments.length === 0 && !portfolio) return 'no_links';
    // Links typed by the user come first: they correct the resume.
    const links = { ...resume.extractedLinks, github: typed[0] ?? github, repositories: [...typed.slice(1), ...repositories] };
    return { name: resume.name, links, givenSites, isFromResume: true, baseline };
  }

  if (typed.length === 0) return 'no_input';
  const links = { github: typed[0], portfolio: null, deployments: [], repositories: typed.slice(1) };
  return { name: null, links, givenSites, isFromResume: false, baseline };
}
