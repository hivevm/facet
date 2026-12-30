/**
 * Tests in a real browser: the behavior of components that only a browser has, such as forms with
 * ElementInternals and accessible names. They run in Chromium, Firefox and WebKit, in each that
 * Playwright finds (bunx playwright-core install chromium-headless-shell firefox webkit), and are
 * skipped in the others. Tests that read the accessibility tree use Chromium only. The bundles of
 * the designs are built into a temporary folder and served on localhost; nothing else is loaded.
 */
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { chromium, firefox, webkit, type Browser, type Page } from 'playwright-core';
import { buildBrowser } from '../../build/browser';
import { version } from '../../package.json';

export const DESIGNS = ['material', 'compact', 'carbon'] as const;
export type Design = (typeof DESIGNS)[number];
/** Every design, and the page without one, on which every component renders headless. */
export const LOOKS = [...DESIGNS, 'headless'] as const;
export type Look = (typeof LOOKS)[number];

export const ENGINES = ['chromium', 'firefox', 'webkit'] as const;
export type Engine = (typeof ENGINES)[number];

/** The browsers that were found. A test of a missing one is skipped. */
export const browsers: Partial<Record<Engine, Browser>> = Object.fromEntries((await Promise.all(
  ([['chromium', chromium], ['firefox', firefox], ['webkit', webkit]] as const).map(async ([name, type]) => [name, await type.launch().catch(() => undefined)] as const),
)).filter(([, b]) => b));
/** Chromium, or undefined when there is none. */
export const browser = browsers.chromium;
/** The engines that were found. */
export const engines = ENGINES.filter((e) => browsers[e]);
const missing = ENGINES.filter((e) => !browsers[e]);
// Verifies: OPS-tests-in-two-gate-jobs The pull requests on GitHub set FACET_BROWSERS=all: there a
// missing browser is an error, not a skipped test (checks.yml).
if (missing.length && process.env.FACET_BROWSERS === 'all') throw new Error(`test/browser: FACET_BROWSERS=all, but no ${missing.join(', ')}`);
if (missing.length) console.warn(`test/browser: no ${missing.join(', ')}, their tests skipped. Install with: bunx playwright-core install chromium-headless-shell firefox webkit`);

/**
 * The bundles, built once for all test files, which share this module, and served on localhost.
 * Always the same folder, emptied before: Bun does not tell when the last file ended. Playwright
 * closes the browser when the tests end.
 */
let served: Promise<ReturnType<typeof Bun.serve>> | undefined;
function serve() {
  return served ??= (async () => {
    const tmp = `${tmpdir()}/facet-browser-tests`, root = `${import.meta.dir}/../..`;
    await rm(tmp, { recursive: true, force: true });
    await Promise.all([...DESIGNS, 'headless'].map((d) => buildBrowser(d, `${tmp}/${d}`, root, version)));
    const server = Bun.serve({ port: 0, async fetch(req) {
      const path = decodeURIComponent(new URL(req.url).pathname), file = Bun.file(`${tmp}${path}`);
      return (await file.exists()) ? new Response(file) : new Response('', { status: 404 });
    } });
    server.unref();
    return server;
  })();
}

/**
 * A page with every component of a design and the given body. Headless: every component, with no
 * design installed (ARCH-framework-and-designs §5). Requests to another host
 * fail, errors of the page fail the test.
 */
export async function open(design: Look, body: string, engine: Engine = 'chromium'): Promise<Page> {
  const server = await serve(), page = await browsers[engine]!.newPage(), base = `http://localhost:${server.port}`;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route((url) => !url.href.startsWith(base), (r) => r.abort());
  await page.route(`${base}/test.html`, (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><head>
    ${design === 'headless' ? '' : `<link rel="stylesheet" href="/${design}/theme.css">`}<script type="module" src="/${design}/facet.js"></script></head><body>${body}</body></html>` }));
  await page.goto(`${base}/test.html`);
  await page.waitForFunction(() => customElements.get('h5-field-text'));
  await page.evaluate(() => Promise.all([...document.querySelectorAll('*')].map((e) => (e as Element & { updateComplete?: Promise<unknown> }).updateComplete)));
  if (errors.length) throw new Error(errors.join('\n'));
  page.on('pageerror', (e) => { throw e; });
  return page;
}
