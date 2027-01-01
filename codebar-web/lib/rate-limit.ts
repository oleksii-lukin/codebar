const WINDOW_MILLISECONDS = 10 * 60 * 1000;
const AUDITS_PER_WINDOW = 10;
const recent = new Map<string, number[]>();

// In-memory and per instance: enough to protect the GitHub quota of a POC, not a production limiter.
export function reserveAudit(client: string, now = Date.now()): boolean {
  const kept = (recent.get(client) ?? []).filter((time) => now - time < WINDOW_MILLISECONDS);
  const isAllowed = kept.length < AUDITS_PER_WINDOW;
  recent.set(client, isAllowed ? [...kept, now] : kept);
  return isAllowed;
}
