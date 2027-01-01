import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import lighthouse from 'lighthouse';
import { chromium, type Browser } from 'playwright-core';
import type { LiveEvidence } from '../core/index.ts';
import { isPublicUrl } from './url-safety.ts';

const VIEWPORTS = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
const DEBUGGING_PORT = 9333;

function emptyEvidence(url: string, error: string | null): LiveEvidence {
  return {
    url, source: 'browser', httpStatus: null,
    lighthouse: { performance: null, accessibility: null, bestPractices: null, seo: null },
    consoleErrors: null, hasSeoMeta: null, hasMobileOverflow: null, screenshots: [], error,
  };
}

async function inspectViewport(browser: Browser, url: string, name: keyof typeof VIEWPORTS, screenshotDirectory: string) {
  const context = await browser.newContext({ viewport: VIEWPORTS[name], acceptDownloads: false });
  await context.route('**/*', async (route) => {
    const requested = route.request().url();
    const isAllowed = requested.startsWith('data:') || await isPublicUrl(requested);
    await (isAllowed ? route.continue() : route.abort());
  });
  const page = await context.newPage();
  let consoleErrors = 0;
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors += 1; });
  page.on('pageerror', () => { consoleErrors += 1; });
  const response = await page.goto(url, { waitUntil: 'load', timeout: 45_000 });
  await page.waitForTimeout(1500);
  const title = await page.title();
  const hasDescription = (await page.locator('meta[name="description"][content]').count()) > 0;
  const hasOverflow = await page.evaluate<boolean>('document.documentElement.scrollWidth > window.innerWidth + 1');
  const screenshot = join(screenshotDirectory, `${name}.png`);
  await page.screenshot({ path: screenshot });
  const finalUrl = page.url();
  await context.close();
  return { status: response?.status() ?? null, consoleErrors, hasSeoMeta: title !== '' && hasDescription, hasOverflow, screenshot, finalUrl };
}

async function measureLighthouse(url: string): Promise<LiveEvidence['lighthouse']> {
  const result = await lighthouse(url, { port: DEBUGGING_PORT, output: 'json', logLevel: 'silent' });
  const score = (key: string) => {
    const value = result?.lhr.categories[key]?.score;
    return typeof value === 'number' ? Math.round(value * 100) : null;
  };
  return { performance: score('performance'), accessibility: score('accessibility'), bestPractices: score('best-practices'), seo: score('seo') };
}

export async function auditLiveDeployment(url: string, screenshotDirectory: string): Promise<LiveEvidence> {
  if (!await isPublicUrl(url)) return emptyEvidence(url, 'URL is not a public http(s) address');
  await mkdir(screenshotDirectory, { recursive: true });
  const browser = await chromium.launch({
    channel: process.env.CODEBAR_BROWSER_CHANNEL ?? 'chrome',
    args: [`--remote-debugging-port=${DEBUGGING_PORT}`],
  });
  try {
    const desktop = await inspectViewport(browser, url, 'desktop', screenshotDirectory);
    const mobile = await inspectViewport(browser, url, 'mobile', screenshotDirectory);
    // Lighthouse drives its own tab, so it gets the already-verified final URL.
    const scores = await isPublicUrl(desktop.finalUrl) ? await measureLighthouse(desktop.finalUrl) : emptyEvidence(url, null).lighthouse;
    return {
      ...emptyEvidence(url, null),
      httpStatus: desktop.status,
      lighthouse: scores,
      consoleErrors: desktop.consoleErrors,
      hasSeoMeta: desktop.hasSeoMeta,
      hasMobileOverflow: mobile.hasOverflow,
      screenshots: [desktop.screenshot, mobile.screenshot],
    };
  } catch (error) {
    return emptyEvidence(url, error instanceof Error ? error.message.split('\n')[0] : 'Audit failed');
  } finally {
    await browser.close();
  }
}
