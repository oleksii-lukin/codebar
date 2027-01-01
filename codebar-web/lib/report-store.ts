import { randomBytes } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Report } from '@codebar/skill/core/types';

// POC storage on the local disk; serverless hosting needs a database here.
const DIRECTORY = join(process.cwd(), '.data', 'reports');
const REPORT_ID = /^[a-f0-9]{32}$/;

export async function saveReport(report: Report): Promise<string> {
  const id = randomBytes(16).toString('hex');
  await mkdir(DIRECTORY, { recursive: true });
  await writeFile(join(DIRECTORY, `${id}.json`), JSON.stringify(report));
  return id;
}

export async function findReport(id: string): Promise<Report | null> {
  if (!REPORT_ID.test(id)) return null;
  try {
    return JSON.parse(await readFile(join(DIRECTORY, `${id}.json`), 'utf8'));
  } catch {
    return null;
  }
}
