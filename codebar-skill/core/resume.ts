// Not part of the core index: only server code should load the PDF engine.
import { extractLinks as readPdfLinks, extractText, getDocumentProxy } from 'unpdf';
import { extractLinks } from './links.ts';
import type { Candidate } from './types.ts';

const NAME_LINE_LIMIT = 60;

export interface ResumeContent {
  /** Null when the resume does not open with a short name line. */
  name: string | null;
  extractedLinks: Candidate['extractedLinks'];
}

function readText(text: string, annotatedUrls: string[]): ResumeContent {
  const heading = text.split('\n').map((line) => line.replace(/^#+\s*/, '').trim()).find((line) => line.length > 0);
  return {
    name: heading && heading.length <= NAME_LINE_LIMIT ? heading : null,
    extractedLinks: extractLinks(text, annotatedUrls),
  };
}

export function readPlainResume(text: string): ResumeContent {
  return readText(text, []);
}

export async function readPdfResume(bytes: Uint8Array): Promise<ResumeContent> {
  const document = await getDocumentProxy(bytes);
  const { text } = await extractText(document, { mergePages: false });
  // Many resumes hide links behind words such as "GitHub", so annotations matter more than visible text.
  const { links } = await readPdfLinks(document);
  return readText(text.join('\n'), links);
}
