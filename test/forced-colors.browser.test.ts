/**
 * Forced colors (high contrast in Windows) in a real browser: the colors of the design are replaced
 * by system colors there, so a state that the design shows by a color alone can vanish. Each pair
 * of states has to look different, in every design (ACC-wcag-aa-everywhere). Chromium and Firefox:
 * WebKit reports the media query when it is emulated, but keeps the colors, as Safari has no such
 * mode.
 */
import { expect, test } from 'bun:test';
import { LOOKS, engines as all, open } from './browser/page';

const engines = all.filter((e) => e !== 'webkit');

const O = '<option value="a">A</option><option value="b">B</option>';
const SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h18v18H3z"/></svg>';
/** A state and the one it has to differ from. */
const PAIRS: [name: string, a: string, b: string][] = [
  ['checkbox checked', '<h5-checkbox checked>A</h5-checkbox>', '<h5-checkbox>A</h5-checkbox>'],
  ['checkbox checked, disabled', '<h5-checkbox checked disabled>A</h5-checkbox>', '<h5-checkbox disabled>A</h5-checkbox>'],
  ['checkbox disabled', '<h5-checkbox checked disabled>A</h5-checkbox>', '<h5-checkbox checked>A</h5-checkbox>'],
  ['switch on', '<h5-switch checked>A</h5-switch>', '<h5-switch>A</h5-switch>'],
  ['switch on, disabled', '<h5-switch checked disabled>A</h5-switch>', '<h5-switch disabled>A</h5-switch>'],
  ['switch disabled', '<h5-switch checked disabled>A</h5-switch>', '<h5-switch checked>A</h5-switch>'],
  ['icon button disabled', `<h5-icon-button aria-label="X" disabled>${SVG}</h5-icon-button>`, `<h5-icon-button aria-label="X">${SVG}</h5-icon-button>`],
  ['button disabled', '<h5-button disabled>Go</h5-button>', '<h5-button>Go</h5-button>'],
  ['segmented button disabled', `<h5-segmented-button label="S" value="a" disabled>${O}</h5-segmented-button>`, `<h5-segmented-button label="S" value="a">${O}</h5-segmented-button>`],
  ['slider disabled', '<h5-slider label="S" value="40" disabled></h5-slider>', '<h5-slider label="S" value="40"></h5-slider>'],
  ['range slider disabled', '<h5-range-slider label="S" start="20" end="60" disabled></h5-range-slider>', '<h5-range-slider label="S" start="20" end="60"></h5-range-slider>'],
  ['text field disabled', '<h5-field-text label="T" value="Ada" disabled></h5-field-text>', '<h5-field-text label="T" value="Ada"></h5-field-text>'],
  ['select disabled', `<h5-select label="S" value="a" disabled>${O}</h5-select>`, `<h5-select label="S" value="a">${O}</h5-select>`],
  // Which option is selected: alike when the selection is drawn by a color alone.
  ['list option selected', `<h5-list label="L" value="a">${O}</h5-list>`, `<h5-list label="L" value="b">${O}</h5-list>`],
  ['radio area disabled', `<h5-area-radio label="R" value="a" disabled>${O}</h5-area-radio>`, `<h5-area-radio label="R" value="a">${O}</h5-area-radio>`],
];

// Verifies: ACC-wcag-aa-everywhere, ACC-wcag-in-the-framework
test.skipIf(!engines.length)('in forced colors, checked, on, selected and disabled stay visible and distinct, in every design and headless, in Chromium and Firefox', async () => {
  const same: string[] = [];
  for (const engine of engines) for (const design of LOOKS) {
    // Each state also beside itself hidden: a state that vanishes looks like nothing.
    const box = (id: string, html: string, hidden = false) => `<div id="${id}" class="box${hidden ? ' hidden' : ''}">${html}</div>`;
    const body = PAIRS.map(([, a, b], i) => box(`a${i}`, a) + box(`b${i}`, b) + box(`ha${i}`, a, true) + box(`hb${i}`, b, true)).join('');
    const page = await open(design, `<style>.box { display: inline-block; width: 320px; padding: 4px; vertical-align: top; } .box > * { vertical-align: top; }
      .hidden > * { visibility: hidden; }</style>${body}`, engine);
    await page.emulateMedia({ forcedColors: 'active' });
    for (const [i, [name]] of PAIRS.entries()) {
      const [a, b, ha, hb] = await Promise.all(['a', 'b', 'ha', 'hb'].map((k) => page.locator(`#${k}${i}`).screenshot()));
      if (a.equals(b)) same.push(`${engine} ${design}: ${name}`);
      if (a.equals(ha) || b.equals(hb)) same.push(`${engine} ${design}: ${name}, invisible`);
    }
    await page.close();
  }
  expect(same).toEqual([]);
}, 120_000);

// Verifies: ACC-wcag-in-the-framework
test.skipIf(!engines.length)('in forced colors, a tag is framed in every design and headless, in Chromium and Firefox', async () => {
  const unframed: string[] = [];
  for (const engine of engines) for (const design of LOOKS) {
    const page = await open(design, '<h5-tag tone="success">Done</h5-tag><span id="text" style="color: CanvasText">x</span>', engine);
    await page.emulateMedia({ forcedColors: 'active' });
    // A frame: a border or an outline of at least 1 px in CanvasText.
    const framed = await page.locator('h5-tag').evaluate((host) => {
      const tag = getComputedStyle(host.shadowRoot!.querySelector('[part~="tag"]')!), text = getComputedStyle(document.querySelector('#text')!).color;
      const drawn = (width: string, style: string, color: string) => parseFloat(width) >= 1 && style !== 'none' && color === text;
      return drawn(tag.borderTopWidth, tag.borderTopStyle, tag.borderTopColor) || drawn(tag.outlineWidth, tag.outlineStyle, tag.outlineColor);
    });
    if (!framed) unframed.push(`${engine} ${design}`);
    await page.close();
  }
  expect(unframed).toEqual([]);
}, 60_000);
