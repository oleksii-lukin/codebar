import type { BarCheck, CheckId, Locale, RedFlagId, RepositoryEvidence, VerdictStatus } from './types.ts';

export interface Messages {
  verdicts: Record<VerdictStatus, string>;
  checks: Record<CheckId, string>;
  redFlags: Record<RedFlagId, string>;
  summary: (passed: number, observed: number) => string;
  insufficient: string;
  questions: {
    failedCheck: (label: string, actual: string, expected: string) => string;
    largestFile: (path: string, lines: number) => string;
    failure: string;
  };
}

export const MESSAGES: Record<Locale, Messages> = {
  en: {
    verdicts: { STRONG_HIRE: 'Strong hire', MEETS_BAR: 'Meets the criteria', BELOW_BAR: 'Has gaps', INSUFFICIENT_EVIDENCE: 'Insufficient evidence' },
    checks: {
      language: 'Primary language', strictTypeScript: 'TypeScript strict mode', anyUsage: 'Use of “any” per 1000 lines', suppressions: 'Unexplained suppressions',
      tests: 'Test files', frameworks: 'At least one of your frameworks', validation: 'Input validation library', componentSize: 'Median component size, lines',
      continuousIntegration: 'CI workflow', httpHealth: 'HTTP status', performance: 'Lighthouse performance', accessibility: 'Lighthouse accessibility',
      seoMeta: 'Title and meta description', mobileLayout: 'No horizontal overflow on mobile', consoleErrors: 'Console errors',
    },
    redFlags: { reviewerInjection: 'Text addressed to an AI reviewer', committedSecret: 'Secret committed to the repository' },
    summary: (passed, observed) => `Checks passed: ${passed} of ${observed} that had data.`,
    insufficient: 'Not enough public code to judge. This says nothing negative about the candidate: ask for a work sample.',
    questions: {
      failedCheck: (label, actual, expected) => `${label}. Your repository: ${actual}. We require: ${expected}. What led to that choice?`,
      largestFile: (path, lines) => `${path} is your largest file (${lines} lines). How would you split it, and what would you keep together?`,
      failure: 'Pick one failure your deployed app can hit in production. How would you detect it and recover?',
    },
  },
  ru: {
    verdicts: { STRONG_HIRE: 'Сильный кандидат', MEETS_BAR: 'Соответствует критериям', BELOW_BAR: 'Есть расхождения', INSUFFICIENT_EVIDENCE: 'Недостаточно данных' },
    checks: {
      language: 'Основной язык', strictTypeScript: 'Строгий режим TypeScript', anyUsage: '«any» на 1000 строк кода', suppressions: 'Отключения проверок без объяснения',
      tests: 'Файлы тестов', frameworks: 'Хотя бы один из ваших фреймворков', validation: 'Библиотека проверки входящих данных', componentSize: 'Медианный размер компонента, строк',
      continuousIntegration: 'CI-пайплайн', httpHealth: 'HTTP-статус', performance: 'Lighthouse: производительность', accessibility: 'Lighthouse: доступность',
      seoMeta: 'Title и meta description', mobileLayout: 'Нет горизонтальной прокрутки на мобильном', consoleErrors: 'Ошибки в консоли',
    },
    redFlags: { reviewerInjection: 'Текст, обращённый к ИИ-проверяющему', committedSecret: 'Секрет закоммичен в репозиторий' },
    summary: (passed, observed) => `Пройдено проверок: ${passed} из ${observed}, по которым есть данные.`,
    insufficient: 'Публичного кода недостаточно для оценки. Это не говорит о кандидате ничего плохого: попросите пример работы.',
    questions: {
      failedCheck: (label, actual, expected) => `${label}. У вас: ${actual}. Мы требуем: ${expected}. Почему так решили?`,
      largestFile: (path, lines) => `${path} — самый большой файл (${lines} строк). Как бы вы его разделили и что оставили бы вместе?`,
      failure: 'Назовите сбой, возможный в вашем задеплоенном приложении. Как вы его обнаружите и восстановитесь?',
    },
  },
  uk: {
    verdicts: { STRONG_HIRE: 'Сильний кандидат', MEETS_BAR: 'Відповідає критеріям', BELOW_BAR: 'Є розбіжності', INSUFFICIENT_EVIDENCE: 'Недостатньо даних' },
    checks: {
      language: 'Основна мова', strictTypeScript: 'Суворий режим TypeScript', anyUsage: '«any» на 1000 рядків коду', suppressions: 'Вимкнення перевірок без пояснення',
      tests: 'Файли тестів', frameworks: 'Хоча б один із ваших фреймворків', validation: 'Бібліотека перевірки вхідних даних', componentSize: 'Медіанний розмір компонента, рядків',
      continuousIntegration: 'CI-пайплайн', httpHealth: 'HTTP-статус', performance: 'Lighthouse: продуктивність', accessibility: 'Lighthouse: доступність',
      seoMeta: 'Title і meta description', mobileLayout: 'Немає горизонтального прокручування на мобільному', consoleErrors: 'Помилки в консолі',
    },
    redFlags: { reviewerInjection: 'Текст, звернений до ШІ-перевіряльника', committedSecret: 'Секрет закомічений у репозиторій' },
    summary: (passed, observed) => `Пройдено перевірок: ${passed} з ${observed}, щодо яких є дані.`,
    insufficient: 'Публічного коду недостатньо для оцінки. Це не свідчить проти кандидата: попросіть приклад роботи.',
    questions: {
      failedCheck: (label, actual, expected) => `${label}. У вас: ${actual}. Ми вимагаємо: ${expected}. Чому так вирішили?`,
      largestFile: (path, lines) => `${path} — найбільший файл (${lines} рядків). Як би ви його розділили і що залишили б разом?`,
      failure: 'Назвіть збій, можливий у вашому задеплоєному застосунку. Як ви його виявите й відновитеся?',
    },
  },
};

export function summarizeChecks(locale: Locale, status: VerdictStatus, checks: BarCheck[]): string {
  const messages = MESSAGES[locale];
  if (status === 'INSUFFICIENT_EVIDENCE') return messages.insufficient;
  const observed = checks.filter((check) => check.outcome !== 'not_observed');
  return messages.summary(observed.filter((check) => check.outcome === 'pass').length, observed.length);
}

/** Questions derived from static evidence; an agent review replaces them with code-specific ones. */
export function draftQuestions(locale: Locale, checks: BarCheck[], repositories: RepositoryEvidence[]): string[] {
  const messages = MESSAGES[locale];
  const questions = checks
    .filter((check) => check.outcome === 'fail')
    .slice(0, 2)
    .map((check) => messages.questions.failedCheck(messages.checks[check.id], check.actual, check.expected));
  const original = repositories.filter((repository) => !repository.isTutorialClone);
  const [largest] = original
    .flatMap(({ name, code }) => (code.largestFile
      ? [{ path: original.length > 1 ? `${name}/${code.largestFile.path}` : code.largestFile.path, lines: code.largestFile.lines }]
      : []))
    .sort((left, right) => right.lines - left.lines);
  if (largest) questions.push(messages.questions.largestFile(largest.path, largest.lines));
  questions.push(messages.questions.failure);
  return questions;
}
