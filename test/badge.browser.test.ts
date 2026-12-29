/**
 * The badge on the design plugin in a real browser (ARCH-framework-and-designs): drawn by the
 * installed design in its sizes and colors, headless without a design, and with a design installed
 * later, composed of entries, and under subclasses.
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

/** Sizes and colors of the dot and of the badge with a text, as the browser computes them. */
const look = (page: Page) => page.evaluate(() => {
  const part = (id: string) => document.querySelector(id)!.shadowRoot!.querySelector<HTMLElement>('[part~="badge"]')!;
  const dot = part('#dot'), text = part('#text'), d = getComputedStyle(dot), t = getComputedStyle(text);
  return {
    small: dot.getBoundingClientRect().width, smallHeight: dot.getBoundingClientRect().height, smallBackground: d.backgroundColor,
    height: text.getBoundingClientRect().height, minWidth: t.minWidth, padding: t.paddingLeft, fontSize: t.fontSize,
    background: t.backgroundColor, color: t.color,
  };
});
/** A color as the browser computes it. */
const computed = (page: Page, value: string) => page.evaluate((v) => {
  const probe = document.body.appendChild(document.createElement('div'));
  probe.style.color = v;
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}, value);
/** The look that the sizes of a specification give. */
const sized = (s: { small: number; height: number; padding: number; fontSize: number }) => ({
  small: s.small, smallHeight: s.small, height: s.height, minWidth: `${s.height}px`, padding: `${s.padding}px`, fontSize: `${s.fontSize}px`,
});

// Verifies: ARCH-framework-and-designs, DSGN-designs-share-one-interface
test.skipIf(!browser)('the installed design draws the badge in its sizes and colors, in every design and browser', async () => {
  for (const engine of engines) for (const design of DESIGNS) {
    const page = await open(design, BODY, engine);
    const spec = SPECS[design], { small, large } = spec.variants;
    expect({ design, engine, ...await look(page) }).toEqual({
      design, engine, ...sized(spec.sizes.default),
      smallBackground: await computed(page, `var(${ROLE[design](small.container)})`),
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
    await page.evaluate(() => { document.body.style.color = 'rgb(10, 20, 30)'; });
    expect({ engine, ...await look(page) }).toEqual({
      engine, ...sized(material.sizes.default), smallBackground: 'rgb(10, 20, 30)',
      background: await computed(page, 'CanvasText'), color: await computed(page, 'Canvas'),
    });
    const parts = await page.evaluate(() => ['#dot', '#text'].map((id) => document.querySelector(id)!.shadowRoot!.querySelector('[part~="badge"]')!.getAttribute('part')));
    expect(parts).toEqual(['badge small', 'badge large']);
    expect(await page.getByRole('img', { name: '12 new messages' }).count()).toBe(1);
    await page.close();
  }
}, 120_000);

// Verifies: ARCH-framework-and-designs
test.skipIf(!browser)('a design installed after the badge rendered, composed of entries, draws each component by its own entry, and keeps what a subclass adds', async () => {
  const page = await open('headless', `${BODY}<x-other id="other" value="1"></x-other><x-added id="added" value="1"></x-added><x-own id="own" value="1"></x-own>`);
  const before = await look(page);
  const got = await page.evaluate(async () => {
    const { install, H5Badge } = await import('/headless/facet.js' as string) as { install: (design: object) => void; H5Badge: typeof HTMLElement & { styles: unknown[] } };
    const sheet = (rule: string) => { const s = new CSSStyleSheet(); s.replaceSync(rule); return s; };
    // Another component on the design plugin, and two subclasses: one adds to the styles of the
    // badge, one has a look of its own.
    customElements.define('x-other', class extends H5Badge { static component = 'other'; });
    customElements.define('x-added', class extends H5Badge { static styles = [...H5Badge.styles, sheet('[part~="large"] { color: rgb(7, 8, 9); }')]; });
    customElements.define('x-own', class extends H5Badge { static styles = [sheet('[part~="large"] { background: rgb(9, 9, 9); }')]; });
    const base = {
      badge: { styles: [sheet('[part~="large"] { background: rgb(50, 50, 50); }')] },
      other: { styles: [sheet('[part~="large"] { background: rgb(60, 60, 60); }')] },
    };
    const mine = { styles: [sheet('[part~="large"] { display: inline-block; height: 20px; background: rgb(1, 2, 3); color: rgb(4, 5, 6); }')] };
    install({ ...base, badge: mine });
    const text = document.querySelector('#text')!;
    text.remove();
    document.body.append(text, Object.assign(document.createElement('h5-badge'), { id: 'late', value: '1' }));
    await Promise.all([...document.querySelectorAll('h5-badge, x-other, x-added, x-own')].map((e) => (e as Element & { updateComplete: Promise<unknown> }).updateComplete));
    const large = (id: string) => getComputedStyle(document.querySelector(id)!.shadowRoot!.querySelector('[part~="large"]')!);
    return {
      text: [large('#text').backgroundColor, large('#text').color, large('#text').height],
      late: large('#late').backgroundColor, other: large('#other').backgroundColor,
      added: [large('#added').backgroundColor, large('#added').color], own: large('#own').backgroundColor,
    };
  });
  expect(before.background).not.toBe('rgb(1, 2, 3)');
  expect(got).toEqual({
    text: ['rgb(1, 2, 3)', 'rgb(4, 5, 6)', '20px'], late: 'rgb(1, 2, 3)', other: 'rgb(60, 60, 60)',
    added: ['rgb(1, 2, 3)', 'rgb(7, 8, 9)'], own: 'rgb(9, 9, 9)',
  });
  await page.close();
}, 60_000);
