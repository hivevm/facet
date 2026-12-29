/**
 * The badge on the design plugin in a real browser (ARCH-framework-and-designs): drawn by the
 * installed design in its sizes and colors, headless without a design, and with an entry of a
 * project's own that replaces the design's.
 */
import { expect, test } from 'bun:test';
import type { Page } from 'playwright-core';
import { DESIGNS, browser, engines, open, type Design } from './browser/page';
import material from '../components/others/badge/spec/design.json';
import compact from '../components/others/badge/spec/design.compact.json';
import carbon from '../components/others/badge/spec/design.carbon.json';

const SPECS = { material, compact, carbon };
/** The custom property of a role in a design. */
const ROLE: Record<Design, (role: string) => string> = {
  material: (r) => `--md-sys-color-${r}`, compact: (r) => `--h5-compact-${r}`, carbon: (r) => `--h5-carbon-${r}`,
};
const BODY = '<h5-badge id="dot" value=""></h5-badge><h5-badge id="text" value="12" label="12 new messages"></h5-badge>';

/** Height and colors of the badge with a text, as the browser computes them. */
const look = (page: Page) => page.evaluate(() => {
  const part = document.querySelector('#text')!.shadowRoot!.querySelector<HTMLElement>('[part~="large"]')!;
  const style = getComputedStyle(part);
  return { height: part.getBoundingClientRect().height, background: style.backgroundColor, color: style.color };
});
/** A color as the browser computes it. */
const computed = (page: Page, value: string) => page.evaluate((v) => {
  const probe = document.body.appendChild(document.createElement('div'));
  probe.style.color = v;
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}, value);

// Verifies: ARCH-framework-and-designs, DSGN-designs-share-one-interface
test.skipIf(!browser)('the installed design draws the badge in its sizes and colors, in every design and browser', async () => {
  for (const engine of engines) for (const design of DESIGNS) {
    const page = await open(design, BODY, engine);
    const spec = SPECS[design], { large } = spec.variants;
    const got = await look(page);
    expect({ design, engine, ...got }).toEqual({
      design, engine, height: spec.sizes.default.height,
      background: await computed(page, `var(${ROLE[design](large.container)})`),
      color: await computed(page, `var(${ROLE[design](large.text)})`),
    });
    await page.close();
  }
}, 120_000);

// Verifies: ARCH-framework-and-designs, ACC-wcag-in-the-framework
test.skipIf(!browser)('without a design the badge renders headless, in the system colors, with its parts and name, in every browser', async () => {
  for (const engine of engines) {
    const page = await open('headless', BODY, engine);
    const got = await look(page);
    expect({ engine, ...got }).toEqual({
      engine, height: material.sizes.default.height,
      background: await computed(page, 'CanvasText'), color: await computed(page, 'Canvas'),
    });
    const parts = await page.evaluate(() => ['#dot', '#text'].map((id) => document.querySelector(id)!.shadowRoot!.querySelector('[part~="badge"]')!.getAttribute('part')));
    expect(parts).toEqual(['badge small', 'badge large']);
    const name = await page.evaluate(() => document.querySelector('#text')!.shadowRoot!.querySelector('[part~="badge"]')!.getAttribute('aria-label'));
    expect(name).toBe('12 new messages');
    await page.close();
  }
}, 120_000);

// Verifies: ARCH-framework-and-designs
test.skipIf(!browser)('a design installed after the badge draws it, and an entry of its own replaces the design\'s', async () => {
  const page = await open('headless', BODY);
  const before = await look(page);
  await page.evaluate(async () => {
    const { install } = await import('/headless/facet.js' as string) as { install: (design: object) => void };
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('[part~="large"] { display: inline-block; height: 20px; background: rgb(1, 2, 3); color: rgb(4, 5, 6); }');
    install({ badge: { styles: [sheet] } });
    await Promise.all([...document.querySelectorAll('h5-badge')].map((e) => (e as Element & { updateComplete: Promise<unknown> }).updateComplete));
  });
  const after = await look(page);
  expect(before.background).not.toBe('rgb(1, 2, 3)');
  expect(after).toEqual({ height: 20, background: 'rgb(1, 2, 3)', color: 'rgb(4, 5, 6)' });
  await page.close();
}, 60_000);
