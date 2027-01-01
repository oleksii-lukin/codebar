import { PRESETS } from '@codebar/skill/core/presets';
import { buildReport } from '@codebar/skill/core/report';
import type { CodeEvidence, LiveEvidence, Locale, Report, RepositoryEvidence, SiteOrigin } from '@codebar/skill/core/types';
import { DICTIONARIES } from './i18n';

// No URL: a made-up GitHub address could belong to a real person.
function invented(name: string, sourceLines: number, code: Partial<CodeEvidence>): RepositoryEvidence {
  return {
    name, url: '', isTutorialClone: false, lastCommitDaysAgo: 12, stars: 8,
    code: {
      primaryLanguage: 'TypeScript', sourceFileCount: 48, sourceLines, strictTypeScript: false,
      anyCount: 1, anyLocations: [], unexplainedSuppressions: [], testFileCount: 0,
      hasContinuousIntegration: false, dependencies: ['next', 'react', 'zod'], medianComponentLines: 90,
      largestFile: null, committedSecrets: [], reviewerInjections: [], ...code,
    },
  };
}

function healthySite(url: string, foundIn: SiteOrigin): LiveEvidence {
  return {
    url, foundIn, source: 'browser', httpStatus: 200,
    lighthouse: { performance: 91, accessibility: 96, bestPractices: 100, seo: 100 },
    consoleErrors: 0, hasSeoMeta: true, hasMobileOverflow: false, screenshots: [], error: null,
  };
}

/**
 * The example report on the landing page: an invented candidate scored by the same code as a real one,
 * so it cannot show a result the product would not produce. It matches candidate B of the sample table.
 */
export function buildSampleReport(locale: Locale): Report {
  const name = `${DICTIONARIES[locale].sample.candidate} B`;
  const silencedWarnings = [{ file: 'src/lib/api.ts', line: 14 }, { file: 'src/lib/auth.ts', line: 52 }];
  return buildReport({
    locale,
    baseline: PRESETS['strict-fullstack'],
    baselineFingerprint: 'sample',
    candidate: { name, sourceFile: null, extractedLinks: { github: null, portfolio: null, deployments: [] } },
    repositories: [
      invented('booking-app', 3600, { unexplainedSuppressions: silencedWarnings, largestFile: { path: 'src/components/BookingForm.tsx', lines: 310 } }),
      invented('price-widget', 900, {}),
    ],
    liveAudit: [healthySite('https://candidate-b.example.com', 'profile'), healthySite('https://booking.example.org', 'repository')],
  });
}
