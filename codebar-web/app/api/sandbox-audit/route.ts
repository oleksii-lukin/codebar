import { GitHubError, PRESETS, type Baseline, type PresetId } from '@codebar/skill/core';
import { validateDocument } from '@codebar/skill/validate';
import { auditPublicProfile } from '@/lib/audit';
import { reserveAudit } from '@/lib/rate-limit';
import { saveReport } from '@/lib/report-store';

export const maxDuration = 90;

const MAX_BODY_CHARACTERS = 32_000;

function refuse(error: string, status: number) {
  return Response.json({ error }, { status });
}

function parseBody(text: string): Record<string, unknown> | null {
  try {
    const body = JSON.parse(text);
    return typeof body === 'object' && body !== null ? body : null;
  } catch {
    return null;
  }
}

function readBaseline(uploaded: unknown, preset: unknown): Baseline | null {
  if (uploaded === undefined) {
    return typeof preset === 'string' && Object.hasOwn(PRESETS, preset) ? PRESETS[preset as PresetId] : null;
  }
  try {
    validateDocument('baseline', uploaded);
    return uploaded as Baseline;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const text = await request.text();
  const body = text.length <= MAX_BODY_CHARACTERS ? parseBody(text) : null;
  if (body === null || typeof body.githubUrl !== 'string') return refuse('invalid_request', 400);
  const baseline = readBaseline(body.baseline, body.preset);
  if (baseline === null) return refuse('invalid_baseline', 400);
  const client = request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'local';
  if (!reserveAudit(client)) return refuse('too_many', 429);

  try {
    const liveUrl = typeof body.liveUrl === 'string' ? body.liveUrl : undefined;
    const report = await auditPublicProfile(body.githubUrl, liveUrl, baseline);
    return Response.json({ id: await saveReport(report), report });
  } catch (error) {
    if (error instanceof GitHubError) return refuse(error.reason, error.reason === 'rate_limited' ? 429 : 400);
    console.error(error);
    return refuse('unavailable', 502);
  }
}
