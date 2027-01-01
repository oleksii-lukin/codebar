import { readFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';
import { extractLinks as readPdfLinks, extractText, getDocumentProxy } from 'unpdf';
import { extractLinks, type Candidate } from '../core/index.ts';

const NAME_LINE_LIMIT = 60;

async function readResume(path: string): Promise<{ text: string; annotatedUrls: string[] }> {
  if (extname(path).toLowerCase() !== '.pdf') return { text: await readFile(path, 'utf8'), annotatedUrls: [] };
  const document = await getDocumentProxy(new Uint8Array(await readFile(path)));
  const { text } = await extractText(document, { mergePages: false });
  // Many resumes hide links behind words such as "GitHub", so annotations matter more than visible text.
  const { links } = await readPdfLinks(document);
  return { text: text.join('\n'), annotatedUrls: links };
}

export async function parseResume(path: string): Promise<Candidate> {
  const { text, annotatedUrls } = await readResume(path);
  const heading = text.split('\n').map((line) => line.replace(/^#+\s*/, '').trim()).find((line) => line.length > 0);
  return {
    name: heading && heading.length <= NAME_LINE_LIMIT ? heading : basename(path, extname(path)),
    sourceFile: basename(path),
    extractedLinks: extractLinks(text, annotatedUrls),
  };
}
