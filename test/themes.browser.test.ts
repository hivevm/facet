/**
 * The presets of themes.css in a real browser (DSGN-themes-from-palettes): one attribute on the
 * root
 * switches every component at once, without reloading.
 */
import { expect, test } from 'bun:test';
import type { Page } from 'playwright-core';
import { DESIGNS, browser, open } from './browser/page';
import { THEME_SYSTEMS, presetsOf } from '../build/themes';

/**
 * Colors that components show: the container of a filled button, the track of a checked switch, the
 * text and the container of a field.
 */
const shown = (page: Page) => page.evaluate(async () => {
  // After the transitions of the colors, which start once the styles are computed.
  const roots = [...document.querySelectorAll("h5-switch, h5-button, h5-field-text")].map((e) => e.shadowRoot!);
  roots.forEach((root) => root.querySelectorAll("*").forEach((n) => getComputedStyle(n).backgroundColor));
  await Promise.all(roots.flatMap((root) => root.getAnimations()).map((a) => a.finished.catch(() => {})));
  const part = (tag: string, name: string) => getComputedStyle(document.querySelector(tag)!.shadowRoot!.querySelector(`[part~="${name}"]`)!);
  return [part('h5-button', 'button').backgroundColor, part('h5-switch', 'track').backgroundColor, part('h5-field-text', 'input').color, part('h5-field-text', 'field').backgroundColor].join(' ');
});

// Verifies: DSGN-themes-from-palettes
test.skipIf(!browser)('data-h5-theme on the root shows each preset as the theme page of the catalog does, and without it the baseline, in every design', async () => {
  for (const design of DESIGNS) {
    const page = await open(design, '<h5-button variant="filled">Go</h5-button><h5-switch checked aria-label="On"></h5-switch><h5-field-text label="Name"></h5-field-text>');
    await page.evaluate((href) => new Promise((resolve) => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href, onload: resolve }))),
      `/${design}/themes.css`);
    const baseline = await shown(page), system = THEME_SYSTEMS[design]!;
    for (const [i, { id }] of presetsOf(design).entries()) {
      await page.evaluate((id) => document.documentElement.setAttribute('data-h5-theme', id), id);
      const chosen = await shown(page);
      // The catalog shows a theme by its whole theme file after the baseline.
      await page.evaluate((css) => { document.documentElement.removeAttribute('data-h5-theme'); document.head.append(Object.assign(document.createElement('style'), { id: 'catalog', textContent: css })); },
        system.toCss(system.presets[i]!));
      expect({ design, id, chosen }).toEqual({ design, id, chosen: await shown(page) });
      expect({ design, id, differs: chosen !== baseline }).toEqual({ design, id, differs: true });
      await page.evaluate(() => document.querySelector('#catalog')!.remove());
    }
    expect({ design, back: await shown(page) }).toEqual({ design, back: baseline });
    await page.close();
  }
}, 60_000);

// Verifies: DSGN-theme-editor
test.skipIf(!browser)('the theme editor follows a preset chosen on the root, and its own colors stay over it, in every design', async () => {
  const other = { material: 'teal', compact: 'cobalt', carbon: 'purple' } as const;
  const first = { material: 'primary', compact: 'accent', carbon: 'accent' } as const;
  for (const design of DESIGNS) {
    const page = await open(design, '<h5-theme-editor label="Colors"></h5-theme-editor>');
    await page.evaluate((href) => new Promise((resolve) => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href, onload: resolve }))),
      `/${design}/themes.css`);
    /** The colors in the fields of the palettes, without refresh(). */
    const fields = () => page.evaluate(async () => {
      const editor = document.querySelector('h5-theme-editor') as HTMLElement & { updateComplete: Promise<unknown> };
      await new Promise((resolve) => setTimeout(resolve));
      await editor.updateComplete;
      return [...editor.shadowRoot!.querySelectorAll<HTMLElement & { value: string }>('[part="field"]')].map((f) => f.value);
    });
    const baseline = await fields();
    await page.evaluate((id) => document.documentElement.setAttribute('data-h5-theme', id), other[design]);
    const preset = await fields();
    expect({ design, follows: preset[0] !== baseline[0] }).toEqual({ design, follows: true });
    // What refresh() would read is what it shows already.
    await page.evaluate(() => (document.querySelector('h5-theme-editor') as HTMLElement & { refresh(): void }).refresh());
    expect({ design, fields: await fields() }).toEqual({ design, fields: preset });
    // An own color of the first palette stays when the preset changes; the others follow.
    await page.evaluate((palette) => { (document.querySelector('h5-theme-editor') as HTMLElement & { value: Record<string, string> }).value = { [palette]: '#aa0000' }; },
      first[design]);
    const own = await fields();
    await page.evaluate(() => document.documentElement.removeAttribute('data-h5-theme'));
    const back = await fields();
    expect({ design, own: back[0], others: back.slice(1) }).toEqual({ design, own: own[0]!, others: baseline.slice(1) });
    await page.close();
  }
}, 60_000);
