/**
 * Forced colors (high contrast in Windows) in a real browser: the colors of the design are replaced
 * by system colors there, so a state that the design shows by a color alone can vanish. Each pair
 * of states has to look different, in every design (ACC-wcag-in-the-framework). Chromium and
 * Firefox: WebKit reports the media query when it is emulated, but keeps the colors, as Safari has
 * no such mode.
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

// Verifies: ACC-wcag-in-the-framework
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

// Verifies: ACC-wcag-in-the-framework
test.skipIf(!engines.length)('in forced colors, what a picker disables is drawn in GrayText at full opacity, in every design and headless, in Chromium and Firefox', async () => {
  const dimmed: string[] = [];
  for (const engine of engines) for (const design of LOOKS) {
    // The pickers render in their closed panels too, which is enough for their computed styles.
    const page = await open(design, `<h5-field-date id="d" label="D" value="2026-03-10" min="2026-03-08" locale="en-US"></h5-field-date>
      <h5-field-time id="t" label="T" value="07:30" disabled></h5-field-time><h5-field-time id="m" label="M" value="09:30" min="08:00"></h5-field-time>
      <h5-field-color id="c" label="C" value="#336699" disabled></h5-field-color><span id="gray" style="color: GrayText">x</span>`, engine);
    await page.emulateMedia({ forcedColors: 'active' });
    const got = await page.evaluate(() => {
      const gray = getComputedStyle(document.querySelector('#gray')!).color;
      const parts = {
        day: ['#d', '[part~="day"][aria-disabled="true"]'], dial: ['#t', '[part="dial"]'], number: ['#m', '[part="number"].disabled'], picker: ['#c', '[part="picker"]'],
      };
      return Object.entries(parts).flatMap(([name, [host, selector]]) => {
        const part = document.querySelector(host!)!.shadowRoot!.querySelector(selector!);
        if (!part) return [`${name}: missing`];
        const style = getComputedStyle(part);
        return style.opacity === '1' && style.color === gray ? [] : [`${name}: ${style.opacity} ${style.color}`];
      });
    });
    dimmed.push(...got.map((g) => `${engine} ${design} ${g}`));
    await page.close();
  }
  expect(dimmed).toEqual([]);
}, 120_000);

// Verifies: ACC-wcag-in-the-framework
test.skipIf(!engines.length)('in forced colors, a disabled picker draws its units, models, numbers, rings, hand, tracks, their rings, and handles in GrayText, an enabled one the rings of its tracks in CanvasText, and the covered number in Canvas, and a covered number out of range stays HighlightText, in every design, in Chromium and Firefox (the handles and the tracks of Compact and Carbon in Firefox)', async () => {
  const lit: string[] = [];
  // Headless draws its pickers the same in and out of forced colors, so it is no case here.
  for (const engine of engines) for (const design of LOOKS.filter((look) => look !== 'headless')) {
    const page = await open(design, `<h5-field-time id="t" label="T" value="07:30" disabled></h5-field-time>
      <h5-field-time id="o" label="O" value="07:30" min="08:00"></h5-field-time>
      <h5-field-color id="c" label="C" value="#336699" disabled></h5-field-color><h5-field-color id="e" label="E" value="#336699"></h5-field-color>
      <span id="GrayText" style="color: GrayText">x</span><span id="CanvasText" style="color: CanvasText">x</span>
      <span id="HighlightText" style="color: HighlightText">x</span><span id="Canvas" style="color: Canvas">x</span>`, engine);
    await page.emulateMedia({ forcedColors: 'active' });
    // Chromium gives no style of a slider's handle, so only Firefox decides the handles.
    const thumb = engine === 'firefox' ? '::-moz-range-thumb' : '';
    const got = await page.evaluate((thumb) => {
      const system = (name: string) => getComputedStyle(document.querySelector(`#${name}`)!).color;
      type Property = 'color' | 'outlineColor' | 'backgroundColor' | 'borderLeftColor';
      // [name, host, selector, property, system color, pseudo-element]; a ring counts only where an
      // outline is drawn.
      const checks: [string, string, string, Property, string, string?][] = [
        ['unit', '#t', '[part~="unit"]', 'color', 'GrayText'], ['unit ring', '#t', '[part~="unit"][part~="current"]', 'outlineColor', 'GrayText'],
        ['hand', '#t', '[part="handle"]', 'backgroundColor', 'GrayText'], ['covered', '#t', '[part="covered"] [part="number"]', 'color', 'Canvas'],
        ['covered out of range', '#o', '[part="covered"] [part="number"].disabled', 'color', 'HighlightText'],
        ['model', '#c', '[part~="model"]', 'color', 'GrayText'], ['model ring', '#c', '[part~="model"][part~="current"]', 'outlineColor', 'GrayText'],
        ['number', '#c', '[part="number"]', 'color', 'GrayText'],
        ...(thumb ? ([['handle', '#c', '[part="slider"]', 'backgroundColor', 'GrayText', thumb], ['handle edge', '#c', '[part="slider"]', 'borderLeftColor', 'Canvas', thumb]] as [string, string, string, Property, string, string][]) : []),
      ];
      return checks.flatMap(([name, host, selector, property, expected, pseudo]) => {
        const part = document.querySelector(host)!.shadowRoot!.querySelector(selector);
        if (!part) return [`${name}: missing`];
        const style = getComputedStyle(part, pseudo);
        if (property === 'outlineColor' && style.outlineStyle === 'none') return [];
        return style[property] === system(expected) ? [] : [`${name}: ${style[property]}`];
      });
    }, thumb);
    // The tracks, drawn on the slider or on its track, where the engine gives the track's style:
    // each color of their images in GrayText, none in the colors they pick from. In every engine,
    // the --track each design draws them from is GrayText too, not the one the slider sets inline.
    // A ring of a track, where a design draws one, in GrayText, and in CanvasText when enabled.
    const tracks = await page.evaluate(([firefox, design]) => {
      const gray = getComputedStyle(document.querySelector('#GrayText')!).color;
      const slider = document.querySelector('#c')!.shadowRoot!.querySelector('[part="slider"]')!;
      const images = [getComputedStyle(slider).backgroundImage, ...(firefox ? [getComputedStyle(slider, '::-moz-range-track').backgroundImage] : [])]
        .filter((image) => image !== 'none');
      const colors = images.flatMap((image) => image.match(/rgba?\([^)]*\)/g) ?? []);
      const track = getComputedStyle(slider).getPropertyValue('--track').trim();
      const ring = (id: string, system: string) => {
        if (!firefox) return [];
        // Compact and Carbon ring their tracks, Material does not.
        const shadow = getComputedStyle(document.querySelector(id)!.shadowRoot!.querySelector('[part="slider"]')!, '::-moz-range-track').boxShadow;
        const expected = getComputedStyle(document.querySelector(`#${system}`)!).color;
        if (shadow === 'none') return design === 'material' ? [] : [`ring of ${id}: none`];
        return (shadow.match(/rgba?\([^)]*\)/g) ?? []).every((c) => c === expected) ? [] : [`ring of ${id}: ${shadow}`];
      };
      return [
        ...ring('#c', 'GrayText'), ...ring('#e', 'CanvasText'),
        ...(colors.every((c) => c === gray) && (colors.length || !firefox) ? [] : [`track: ${images.join(' ') || 'none'}`]),
        ...(/^linear-gradient\(\s*GrayText\s*,\s*GrayText\s*\)$/i.test(track) ? [] : [`--track: ${track}`]),
      ];
    }, [engine === 'firefox', design] as const);
    lit.push(...[...got, ...tracks].map((g) => `${engine} ${design} ${g}`));
    await page.close();
  }
  expect(lit).toEqual([]);
}, 120_000);

// Verifies: ACC-wcag-in-the-framework, CMP-text-completions-and-suggestion
test.skipIf(!engines.length)('in forced colors, the option marked in a list of completions is ringed in the color of the text as the active one, not in Highlight as a chosen one, in every design, in Chromium and Firefox', async () => {
  const wrong: string[] = [];
  for (const engine of engines) for (const design of LOOKS.filter((look) => look !== 'headless')) {
    const page = await open(design, `<h5-field-text id="q" label="Prompt" completions><option>/compact</option><option>/config</option></h5-field-text>
      <span id="CanvasText" style="color: CanvasText">x</span>`, engine);
    await page.emulateMedia({ forcedColors: 'active' });
    await page.locator('#q').locator('.control').focus();
    await page.keyboard.type('/');
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 50))));
    const got = await page.evaluate(() => {
      const marked = document.querySelector('#q')!.shadowRoot!.querySelector('[part="option"].active');
      if (!marked) return 'missing';
      const style = getComputedStyle(marked);
      return `${style.outlineStyle} ${style.outlineColor === getComputedStyle(document.querySelector('#CanvasText')!).color}`;
    });
    if (got !== 'solid true') wrong.push(`${engine} ${design}: ${got}`);
    await page.close();
  }
  expect(wrong).toEqual([]);
}, 120_000);

// Verifies: CMP-buttons-and-icon-buttons, ACC-wcag-in-the-framework
test.skipIf(!engines.length)('in forced colors, a toggle that is on is ringed inside in Highlight, 2 px, one that is off not, a disabled one that is on in GrayText, the button and the icon button, in every design, in Chromium and Firefox', async () => {
  const wrong: string[] = [];
  for (const engine of engines) for (const design of LOOKS.filter((look) => look !== 'headless')) {
    const page = await open(design, `<h5-button id="b1" toggle pressed>On</h5-button><h5-button id="b0" toggle>Off</h5-button>
      <h5-button id="bd" toggle pressed disabled>On</h5-button>
      <h5-icon-button id="i1" toggle pressed aria-label="Pin">${SVG}</h5-icon-button><h5-icon-button id="i0" toggle aria-label="Pin">${SVG}</h5-icon-button>
      <h5-icon-button id="f1" variant="filled" toggle pressed aria-label="Pin">${SVG}</h5-icon-button>
      <h5-icon-button id="id" toggle pressed disabled aria-label="Pin">${SVG}</h5-icon-button>
      <span id="Highlight" style="color: Highlight">x</span><span id="GrayText" style="color: GrayText">x</span>`, engine);
    await page.emulateMedia({ forcedColors: 'active' });
    const got = await page.evaluate(() => {
      const system = (name: string) => getComputedStyle(document.querySelector(`#${name}`)!).color;
      const ring = (id: string) => {
        const host = document.querySelector(`#${id}`)!, part = host.shadowRoot!.querySelector(host.localName === 'h5-button' ? 'button' : '[part="container"]')!;
        const style = getComputedStyle(part);
        const color = style.outlineColor === system('Highlight') ? 'Highlight' : style.outlineColor === system('GrayText') ? 'GrayText' : 'other';
        return `${style.outlineStyle} ${style.outlineWidth} ${color} ${parseFloat(style.outlineOffset) < 0 ? 'inside' : 'outside'}`;
      };
      return Object.fromEntries(['b1', 'b0', 'bd', 'i1', 'i0', 'f1', 'id'].map((id) => [id, ring(id)]));
    });
    const on = 'solid 2px Highlight inside', off = (s: string) => !s.includes('Highlight') && !s.includes('GrayText');
    const fails = [
      ...['b1', 'i1', 'f1'].filter((id) => got[id] !== on),
      ...['b0', 'i0'].filter((id) => !off(got[id]!)),
      ...['bd', 'id'].filter((id) => got[id] !== 'solid 2px GrayText inside'),
    ];
    if (fails.length) wrong.push(`${engine} ${design}: ${fails.map((id) => `${id} ${got[id]}`).join(', ')}`);
    await page.close();
  }
  expect(wrong).toEqual([]);
}, 120_000);
