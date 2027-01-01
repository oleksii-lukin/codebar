import { BASELINE_SCHEMA_URL } from './presets.ts';
import type { Baseline } from './types.ts';

const LEAKS: Record<string, RegExp> = {
  secret: /AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{36}|sk-(ant-)?[A-Za-z0-9_-]{20,}|-----BEGIN|(password|secret|token|api[_-]?key)\s*[:=]\s*\S+/i,
  url: /\b[a-z][a-z0-9+.-]*:\/\/\S+/i,
  email: /\b[\w.+-]+@[\w-]+\.[a-z]{2,}\b/i,
  ipAddress: /\b\d{1,3}(\.\d{1,3}){3}\b/,
  internalHost: /\b[a-z0-9-]+\.(internal|local|corp|lan|intranet)\b/i,
  homePath: /(\/home\/|\/Users\/|[A-Z]:\\)/,
};

export interface Leak {
  field: string;
  kind: string;
}

/** Deterministic last gate before a baseline leaves the company: reports where something private may sit. */
export function findLeaks(baseline: Baseline): Leak[] {
  const leaks: Leak[] = [];
  const visit = (value: unknown, field: string): void => {
    if (typeof value === 'string' && value !== BASELINE_SCHEMA_URL) {
      for (const [kind, pattern] of Object.entries(LEAKS)) {
        if (pattern.test(value)) leaks.push({ field, kind });
      }
    } else if (value !== null && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) visit(child, field ? `${field}.${key}` : key);
    }
  };
  visit(baseline, '');
  return leaks;
}
