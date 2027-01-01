import { readFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';
import type { Candidate } from '../core/index.ts';
import { readPdfResume, readPlainResume } from '../core/resume.ts';

export async function parseResume(path: string): Promise<Candidate> {
  const isPdf = extname(path).toLowerCase() === '.pdf';
  const { name, extractedLinks } = isPdf
    ? await readPdfResume(new Uint8Array(await readFile(path)))
    : readPlainResume(await readFile(path, 'utf8'));
  return { name: name ?? basename(path, extname(path)), sourceFile: basename(path), extractedLinks };
}
