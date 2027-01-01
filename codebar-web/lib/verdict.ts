import type { Report, VerdictStatus } from '@codebar/skill/core/types';

export function meetsCriteria({ verdict }: Report): boolean {
  return verdict.status === 'MEETS_BAR' || verdict.status === 'STRONG_HIRE';
}

export const VERDICT_STYLE: Record<VerdictStatus, string> = {
  STRONG_HIRE: 'meets', MEETS_BAR: 'meets', BELOW_BAR: 'misses', INSUFFICIENT_EVIDENCE: '',
};
