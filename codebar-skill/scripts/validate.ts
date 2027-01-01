import { lstat, readFile, realpath } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import type { AgentAssessment, Citation } from '../core/index.ts';
import assessmentSchema from '../schemas/assessment.schema.json' with { type: 'json' };
import baselineSchema from '../schemas/baseline.schema.json' with { type: 'json' };
import reportSchema from '../schemas/report.schema.json' with { type: 'json' };

const ajv = new Ajv2020({ allErrors: true });
addFormats.default(ajv);

const validators = {
  baseline: ajv.compile(baselineSchema),
  report: ajv.compile(reportSchema),
  assessment: ajv.compile(assessmentSchema),
};

export function validateDocument(kind: keyof typeof validators, document: unknown): void {
  const validate = validators[kind];
  if (!validate(document)) throw new Error(`Invalid ${kind}: ${ajv.errorsText(validate.errors)}`);
}

async function citationExists(citation: Citation, clones: string[]): Promise<boolean> {
  for (const clone of clones) {
    const path = resolve(clone, citation.file);
    try {
      const isInside = (await realpath(path)).startsWith((await realpath(clone)) + sep);
      if (!isInside || !(await lstat(path)).isFile()) continue;
      if (citation.line <= (await readFile(path, 'utf8')).split('\n').length) return true;
    } catch {
      continue;
    }
  }
  return false;
}

/** Rejects a review that cites files or lines the candidate's code does not have. */
export async function validateAssessment(assessment: AgentAssessment, clones: string[]): Promise<void> {
  validateDocument('assessment', assessment);
  const citations = [
    ...assessment.proofSnippets,
    ...assessment.rules.flatMap((rule) => (rule.citation ? [rule.citation] : [])),
  ];
  const missing: string[] = [];
  for (const citation of citations) {
    if (!await citationExists(citation, clones)) missing.push(`${citation.file}:${citation.line}`);
  }
  if (missing.length > 0) throw new Error(`Assessment cites code that does not exist: ${missing.join(', ')}`);
  const uncited = assessment.rules.filter((rule) => rule.outcome !== 'not_observed' && !rule.citation);
  if (uncited.length > 0) throw new Error(`Rules judged without a citation: ${uncited.map((rule) => rule.rule).join('; ')}`);
}
