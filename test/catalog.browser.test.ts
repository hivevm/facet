/**
 * The two tabs of a catalog page, "Framework" and the name of its design, in real browsers: which
 * one is shown, and what follows it. The pages are built into a temporary folder.
 */
import { afterAll, expect, test } from 'bun:test';
import { $ } from 'bun';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { relative, resolve } from 'node:path';
import type { Page } from 'playwright-core';
import { browsers, engines } from './browser/page';

const PAGES = ['compact-button.html', 'compact-tabs.html', 'compact-menu.html'];
const catalog = `${import.meta.dir}/../catalog`;
let tmp = '', server: ReturnType<typeof Bun.serve> | undefined;

/**
 * The pages, built once. Their paths lead from there to the sources, so that
 * catalog/.out/ stays as it is.
 */
async function serve() {
  if (server) return server;
  const { files } = await import('../catalog/generate');
  tmp = await mkdtemp(`${tmpdir()}/facet-catalog-`);
  for (const page of PAGES) {
    await Bun.write(`${tmp}/src/${page}`, files[page]!.replace(/(src|href)="((?:\.\.\/)+[^"]+\.(?:ts|css))"/g, (_m, name, path) => `${name}="${relative(`${tmp}/src`, resolve(catalog, '.out', path))}"`));
    await $`bun build ${tmp}/src/${page} --compile --target=browser --outdir=${tmp}/dist`.quiet();
  }
  return server = Bun.serve({ port: 0, async fetch(req) {
    const file = Bun.file(`${tmp}/dist${new URL(req.url).pathname}`);
    return (await file.exists()) ? new Response(file) : new Response('', { status: 404 });
  } });
}
afterAll(async () => {
  await server?.stop(true);
  if (tmp) await rm(tmp, { recursive: true, force: true });
});

/** The part shown, and the one the contents beside the page list. */
const shown = (page: Page) => page.evaluate(() => ({
  sections: [...document.querySelectorAll<HTMLElement>('#parts > [slot]')].filter((e) => e.getClientRects().length).map((e) => e.slot).join(),
  contents: [...document.querySelectorAll<HTMLElement>('.toc [data-part]')].filter((e) => e.getClientRects().length).map((e) => e.dataset.part).join(),
}));
const only = (part: string) => ({ sections: part, contents: part });
const tab = (page: Page, name: string) => page.locator('#parts').getByRole('tab', { name, exact: true });

for (const engine of engines) {
  test(`the tabs of a catalog page show one part at a time, and the next page shows the same, in Compact and ${engine}`, async () => {
    const base = `http://localhost:${(await serve()).port}`, context = await browsers[engine]!.newContext({ viewport: { width: 1360, height: 850 } });
    const page = await context.newPage(), errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const open = async (path: string) => {
      await page.goto('about:blank');
      await page.goto(`${base}/${path}`);
      await page.waitForFunction(() => !!document.querySelector('#parts')?.shadowRoot?.querySelector('[role="tab"]'));
    };

    // The design's part has the demo, so it is open first.
    await open('compact-button.html');
    expect(await shown(page)).toEqual(only('design'));

    // The choice closes the other part, stays on the next page, and after a reload too.
    await page.evaluate(() => document.querySelector('#measurements')!.scrollIntoView());
    await tab(page, 'Framework').click();
    expect(await shown(page)).toEqual(only('framework'));
    // The part starts at its top, below the tabs.
    await page.waitForFunction(() => {
      const top = document.querySelector('#main')!.getBoundingClientRect().top, first = document.querySelector('#parts [slot="framework"]')!.getBoundingClientRect().top;
      return first >= top && first < top + 150;
    }, undefined, { timeout: 5000 });
    await open('compact-tabs.html');
    expect(await shown(page)).toEqual(only('framework'));

    // A section in the address opens its part and is scrolled to, also by a link of the contents.
    await open('compact-button.html#measurements');
    expect(await shown(page)).toEqual(only('design'));
    await open('compact-tabs.html#content');
    expect(await shown(page)).toEqual(only('framework'));
    await page.waitForFunction(() => document.querySelector('#main')!.scrollTop > 0, undefined, { timeout: 5000 });

    // A choice after that wins over the address, also after a reload.
    await tab(page, 'Compact').click();
    await page.reload();
    await page.waitForFunction(() => !!document.querySelector('#parts')?.shadowRoot?.querySelector('[role="tab"]'));
    expect(await shown(page)).toEqual(only('design'));

    // The tabs of the demo, inside of them, change nothing around them, nor the address.
    await open('compact-tabs.html#demo');
    await page.locator('#stage').getByRole('tab').nth(1).click();
    expect(await shown(page)).toEqual(only('design'));
    expect(new URL(page.url()).hash).toBe('#demo');

    // What was hidden while the page loaded is measured and drawn when its tab opens.
    await tab(page, 'Framework').click();
    await open('compact-button.html');
    const drawn = () => page.evaluate(() => document.querySelectorAll('#anatomy svg .marker').length);
    expect(await drawn()).toBe(0);
    await tab(page, 'Compact').click();
    await page.waitForFunction(() => document.querySelectorAll('#anatomy svg .marker').length > 0, undefined, { timeout: 5000 });

    // The focus is not hidden behind the tabs, which stay in view (WCAG 2.4.11).
    await open('compact-menu.html#accessibility');
    await page.evaluate(() => { const main = document.querySelector('#main')!; main.scrollTop = main.scrollHeight; });
    const covered = await page.evaluate(() => {
      const list = document.querySelector('#parts')!.shadowRoot!.querySelector('[part="list"]')!;
      const out: string[] = [], links = [...document.querySelectorAll<HTMLElement>('#parts [slot="framework"] a')].reverse();
      if (!links.length) out.push('no link to test with');
      for (const el of links) {
        el.focus();
        if (el.getBoundingClientRect().top < list.getBoundingClientRect().bottom) out.push(el.textContent!.slice(0, 40));
      }
      return out;
    });
    expect(covered).toEqual([]);
    // A section in the address scrolls the content, never the window with the app bar and the tabs.
    await open('compact-menu.html#color');
    await page.waitForFunction(() => document.querySelector('#main')!.scrollTop > 0, undefined, { timeout: 5000 });
    expect(await page.evaluate(() => ({ window: scrollY, tabs: document.querySelector('#parts')!.shadowRoot!.querySelector('[part="list"]')!.getBoundingClientRect().top >= 0 }))).toEqual({ window: 0, tabs: true });
    expect(errors).toEqual([]);
    await context.close();
  }, 60_000);
}
