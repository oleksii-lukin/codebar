import type { Baseline } from './types.ts';

export const BASELINE_SCHEMA_URL = 'https://codebar.dev/schemas/baseline-v1.json';

export type PresetId = 'strict-fullstack' | 'performance-frontend' | 'indie-builder';

function definePreset(overrides: Pick<Baseline, 'stack' | 'productionBar'> & { strict: boolean; maxAny: number; componentLines: number }): Baseline {
  return {
    $schema: BASELINE_SCHEMA_URL,
    version: '1.0.0',
    generatedAt: '2027-01-01T00:00:00Z',
    stack: overrides.stack,
    explicitRules: {
      sources: [],
      strictTypeScript: overrides.strict,
      maxAnyTolerance: overrides.maxAny,
      requiredPatterns: [],
      forbiddenPatterns: [],
    },
    implicitMetrics: {
      avgComponentLines: overrides.componentLines,
      testCoverageTarget: 'critical-paths',
      errorHandlingStyle: 'unspecified',
      gitDiscipline: 'unspecified',
    },
    productionBar: overrides.productionBar,
    customReviewerPrompt: '',
  };
}

export const PRESETS: Record<PresetId, Baseline> = {
  'strict-fullstack': definePreset({
    stack: { primaryLanguage: 'TypeScript', frameworks: ['Next.js', 'React'], testing: ['Vitest'], stateManagement: [], validation: ['Zod'] },
    strict: true, maxAny: 0, componentLines: 120,
    productionBar: { minLighthousePerformance: 80, minLighthouseAccessibility: 90, requiresResponsiveMobile: true, requiresCleanSeoMeta: true },
  }),
  'performance-frontend': definePreset({
    stack: { primaryLanguage: 'TypeScript', frameworks: ['React', 'Vue', 'Svelte', 'Astro', 'Next.js'], testing: [], stateManagement: [], validation: [] },
    strict: true, maxAny: 1, componentLines: 150,
    productionBar: { minLighthousePerformance: 90, minLighthouseAccessibility: 95, requiresResponsiveMobile: true, requiresCleanSeoMeta: true },
  }),
  'indie-builder': definePreset({
    stack: { primaryLanguage: 'TypeScript', frameworks: [], testing: [], stateManagement: [], validation: [] },
    strict: false, maxAny: 5, componentLines: 220,
    productionBar: { minLighthousePerformance: 70, minLighthouseAccessibility: 80, requiresResponsiveMobile: true, requiresCleanSeoMeta: true },
  }),
};
