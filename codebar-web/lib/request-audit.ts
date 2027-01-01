import type { Report } from '@codebar/skill/core/types';
import type { Dictionary } from './i18n';

export type AuditResult = { id: string; report: Report } | { error: keyof Dictionary['errors'] };

export async function requestAudit(form: FormData): Promise<AuditResult> {
  try {
    const response = await fetch('/api/sandbox-audit', { method: 'POST', body: form });
    return await response.json();
  } catch {
    return { error: 'unavailable' };
  }
}
