/**
 * Tests in a real browser: the behavior of components that only a browser has, such as forms with ElementInternals and accessible names.
 * They run in Chromium when Playwright finds one (bunx playwright-core install chromium-headless-shell) and are skipped otherwise.
 * The bundles of the designs are built into a temporary folder and served on localhost; nothing else is loaded.
 */
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { chromium, type Browser, type Page } from 'playwright-core';
import { buildBrowser } from '../../build/browser';
import { version } from '../../package.json';

export const DESIGNS = ['material', 'compact', 'carbon'] as const;
export type Design = (typeof DESIGNS)[number];

/** The browser, or undefined when there is none: then the tests are skipped. */
export const browser: Browser | undefined = await chromium.launch().catch(() => undefined);
if (!browser) console.warn('test/browser: no Chromium, browser tests skipped. Install one with: bunx playwright-core install chromium-headless-shell');

/**
 * The bundles, built once for all test files, which share this module, and served on localhost. Always the same folder, emptied
 * before: Bun does not tell when the last file ended. Playwright closes the browser when the tests end.
 */
let served: Promise<ReturnType<typeof Bun.serve>> | undefined;
function serve() {
  return served ??= (async () => {
    const tmp = `${tmpdir()}/facet-browser-tests`, root = `${import.meta.dir}/../..`;
    await rm(tmp, { recursive: true, force: true });
    await Promise.all(DESIGNS.map((d) => buildBrowser(d, `${tmp}/${d}`, root, version)));
    const server = Bun.serve({ port: 0, async fetch(req) {
      const path = decodeURIComponent(new URL(req.url).pathname), file = Bun.file(`${tmp}${path}`);
      return (await file.exists()) ? new Response(file) : new Response('', { status: 404 });
    } });
    server.unref();
    return server;
  })();
}

/** A page with every component of a design and the given body. Requests to another host fail, errors of the page fail the test. */
export async function open(design: Design, body: string): Promise<Page> {
  const server = await serve(), page = await browser!.newPage(), base = `http://localhost:${server.port}`;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route((url) => !url.href.startsWith(base), (r) => r.abort());
  await page.route(`${base}/test.html`, (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><head>
    <link rel="stylesheet" href="/${design}/theme.css"><script type="module" src="/${design}/facet.js"></script></head><body>${body}</body></html>` }));
  await page.goto(`${base}/test.html`);
  await page.waitForFunction(() => customElements.get('h5-field-text'));
  await page.evaluate(() => Promise.all([...document.querySelectorAll('*')].map((e) => (e as Element & { updateComplete?: Promise<unknown> }).updateComplete)));
  if (errors.length) throw new Error(errors.join('\n'));
  page.on('pageerror', (e) => { throw e; });
  return page;
}
