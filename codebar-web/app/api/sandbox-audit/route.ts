import { GitHubError } from '@codebar/skill/core';
import { auditCandidate } from '@/lib/audit';
import { reserveAudit } from '@/lib/rate-limit';
import { MAX_FORM_BYTES, readAuditForm } from '@/lib/read-audit-form';
import { saveReport } from '@/lib/report-store';

export const maxDuration = 90;

function refuse(error: string, status: number) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  // Checked before the body is read, so an oversized upload is never buffered.
  const length = Number(request.headers.get('content-length'));
  if (!length || length > MAX_FORM_BYTES) return refuse('invalid_request', 400);
  const client = request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'local';
  if (!reserveAudit(client)) return refuse('too_many', 429);
  const form = await request.formData().catch(() => null);
  if (form === null) return refuse('invalid_request', 400);

  try {
    const audit = await readAuditForm(form);
    if (typeof audit === 'string') return refuse(audit, 400);
    const report = await auditCandidate(audit);
    return Response.json({ id: await saveReport(report), report });
  } catch (error) {
    if (error instanceof GitHubError) return refuse(error.reason, error.reason === 'rate_limited' ? 429 : 400);
    console.error(error);
    return refuse('unavailable', 502);
  }
}
