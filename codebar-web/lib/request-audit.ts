import type { Report } from '@codebar/skill/core/types';
import type { Dictionary } from './i18n';

export type AuditResult = { id: string; report: Report } | { error: keyof Dictionary['errors'] };

export async function requestAudit(payload: Record<string, unknown>): Promise<AuditResult> {
  try {
    const response = await fetch('/api/sandbox-audit', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return await response.json();
  } catch {
    return { error: 'unavailable' };
  }
}
