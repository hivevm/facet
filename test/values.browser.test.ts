/**
 * Toggles, choices, sliders and progress on the design plugin in a real browser
 * (ARCH-framework-and-designs): headless without a design, with their parts, keys, form values and
 * names, the state of a checkbox and a switch shown by shape; and the icons and options of a
 * design installed later.
 */
import { expect, test } from 'bun:test';
import { LOOKS, browser, engines, open } from './browser/page';

const BODY = `<form id="f">
  <h5-checkbox id="c" name="c" aria-label="Agree"></h5-checkbox>
  <h5-checkbox id="ci" indeterminate aria-label="Some"></h5-checkbox>
  <h5-switch id="s" name="s" aria-label="Wifi"></h5-switch>
  <h5-segmented-button id="sb" name="sb" label="View"><option value="a">List</option><option value="b">Grid</option></h5-segmented-button>
  <h5-area-checkbox id="ac" name="ac" label="Toppings"><option value="x">Cheese</option><option value="y">Ham</option></h5-area-checkbox>
  <h5-area-radio id="ar" name="ar" label="Size"><option value="m">Medium</option><option value="l">Large</option></h5-area-radio>
  <h5-slider id="sl" name="sl" label="Volume" value="40"></h5-slider>
  <h5-range-slider id="rs" name="rs" label="Price" start="20" end="60"></h5-range-slider>
  <h5-progress id="p" value="30" aria-label="Upload"></h5-progress>
  <h5-progress id="pc" variant="circular" value="30" aria-label="Sync"></h5-progress>
</form>`;
const COMPONENTS = ['c', 's', 'sb', 'ac', 'ar', 'sl', 'rs', 'p'];

// Verifies: ARCH-framework-and-designs, ACC-wcag-in-the-framework
test.skipIf(!browser)('without a design the toggles, choices, sliders and progress render headless, with their parts, keys, form values and names, in every browser', async () => {
  for (const engine of engines) {
    const page = await open('headless', BODY, engine);
    await page.evaluate(() => { document.body.style.color = 'rgb(10, 20, 30)'; });
    const parts = await page.evaluate((ids) => Object.fromEntries(ids.map((id) => [id,
      [...new Set([...document.querySelector(`#${id}`)!.shadowRoot!.querySelectorAll('[part]')].flatMap((e) => e.getAttribute('part')!.split(' ')))].sort()])), COMPONENTS);
    expect({ engine, parts }).toEqual({ engine, parts: {
      c: ['container', 'icon', 'mark', 'root', 'state', 'target'], s: ['handle', 'position', 'state', 'target', 'track'], sb: ['group', 'label', 'segment', 'tooltip'],
      ac: ['area', 'container', 'group', 'icon', 'label', 'mark', 'option', 'state', 'support', 'text'], ar: ['area', 'container', 'dot', 'group', 'label', 'option', 'state', 'support', 'text'],
      sl: ['active', 'handle', 'input', 'slider', 'track', 'value'], rs: ['active', 'end', 'handle', 'input', 'slider', 'start', 'track', 'value'], p: ['active', 'bar', 'track'],
    } });
    // The targets of the toggles are 24 px at least (WCAG 2.5.8), in the color of the text.
    const sizes = await page.evaluate(() => ['#c', '#s'].map((id) => {
      const target = document.querySelector(id)!.shadowRoot!.querySelector('[part="target"]')!.getBoundingClientRect();
      const box = document.querySelector(id)!.shadowRoot!.querySelector<HTMLElement>('[part="container"], [part="track"]')!;
      return { width: target.width >= 24, height: target.height >= 24, color: getComputedStyle(box).borderTopColor };
    }));
    expect(sizes).toEqual([{ width: true, height: true, color: 'rgb(10, 20, 30)' }, { width: true, height: true, color: 'rgb(10, 20, 30)' }]);

    // The state shows by shape: a mark appears in the checkbox, the handle of the switch moves.
    const shape = () => page.evaluate(() => {
      const mark = (id: string) => { const m = document.querySelector(id)!.shadowRoot!.querySelector('[part="mark"]')!.getBoundingClientRect(); return [Math.round(m.width), Math.round(m.height)]; };
      const handle = document.querySelector('#s')!.shadowRoot!.querySelector('[part="handle"]')!.getBoundingClientRect().left - document.querySelector('#s')!.getBoundingClientRect().left;
      return { checkbox: mark('#c'), indeterminate: mark('#ci'), handle: Math.round(handle) };
    });
    const off = await shape();
    await page.locator('#c').focus();
    await page.keyboard.press(' ');
    await page.locator('#s').focus();
    await page.keyboard.press(' ');
    const on = await shape();
    expect({ engine, off: off.checkbox, on: on.checkbox[0]! > 0 && on.checkbox[1]! > 0, indeterminate: off.indeterminate[0]! > off.indeterminate[1]!, moved: on.handle > off.handle })
      .toEqual({ engine, off: [0, 0], on: true, indeterminate: true, moved: true });

    // Keys: arrows choose a segment and a radio button, Space checks a box, an arrow moves the
    // slider.
    await page.locator('#sb').evaluate((e) => (e.shadowRoot!.querySelector('button') as HTMLElement).focus());
    await page.keyboard.press('ArrowRight');
    // The focus shows apart from the selection, on the selected segment too (WCAG 2.4.7).
    const ring = await page.locator('#sb').evaluate((e) => { const s = getComputedStyle(e.shadowRoot!.activeElement!); return [s.outlineStyle, s.outlineOffset]; });
    expect({ engine, ring }).toEqual({ engine, ring: ['solid', '2px'] });
    await page.locator('#ar').evaluate((e) => (e.shadowRoot!.querySelector('button') as HTMLElement).focus());
    await page.keyboard.press('ArrowDown');
    await page.locator('#ac').evaluate((e) => (e.shadowRoot!.querySelector('button') as HTMLElement).focus());
    await page.keyboard.press(' ');
    await page.locator('#sl').evaluate((e) => (e.shadowRoot!.querySelector('input') as HTMLElement).focus());
    await page.keyboard.press('ArrowRight');
    const form = await page.evaluate(() => [...new FormData(document.querySelector('form')!)].map(([k, v]) => `${k}=${v}`));
    expect({ engine, form }).toEqual({ engine, form: ['c=on', 's=on', 'sb=b', 'ac=x', 'ar=l', 'sl=41', 'rs=20', 'rs=60'] });

    if (engine === 'chromium') {
      // The roles of the toggles and the progress are in their ElementInternals, which only the
      // browser's tree shows.
      const cdp = await page.context().newCDPSession(page);
      const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { role?: { value: string }; name?: { value: string } }[] };
      const named = (role: string) => nodes.filter((n) => n.role?.value === role).map((n) => n.name?.value).sort();
      expect({
        checkbox: named('checkbox'), switch: named('switch'), radio: named('radio'), slider: named('slider'), progressbar: named('progressbar'),
      }).toEqual({
        checkbox: ['Agree', 'Cheese', 'Ham', 'Some'], switch: ['Wifi'], radio: ['Grid', 'Large', 'List', 'Medium'],
        slider: ['Price, maximum', 'Price, minimum', 'Volume'], progressbar: ['Sync', 'Upload'],
      });
    }
    await page.close();
  }
}, 120_000);

// Verifies: ARCH-framework-and-designs
test.skipIf(!browser)('the icons and sizes of a design installed later take effect, the state stays', async () => {
  const page = await open('headless', '<h5-checkbox id="c" checked aria-label="A"></h5-checkbox><h5-progress id="p" variant="circular" value="50" aria-label="B"></h5-progress>');
  const got = await page.evaluate(async () => {
    type Facet = Element & { updateComplete: Promise<unknown>; checked?: boolean };
    const { install } = await import('/headless/facet.js' as string) as { install: (design: object) => void };
    const view = () => ({
      checkbox: document.querySelector('#c')!.shadowRoot!.querySelector('[part="icon"]')!.textContent!.trim(),
      circle: document.querySelector('#p')!.shadowRoot!.querySelector('svg')!.getAttribute('viewBox'),
    });
    const before = view();
    // The circle takes its sizes from the frame of the design, as custom properties of the host.
    const circle = new CSSStyleSheet();
    circle.replaceSync(':host { --h5-progress-diameter: 48; --h5-progress-circle-thickness: 6; --h5-progress-gap: 0; }');
    install({
      checkbox: { styles: [], icons: { check: 'drawn' } },
      progress: { styles: [circle] },
    });
    await Promise.all([...document.querySelectorAll<Facet>('#c, #p')].map((e) => e.updateComplete));
    return { before, after: view(), checked: (document.querySelector('#c') as Facet).checked };
  });
  expect(got).toEqual({
    before: { checkbox: '', circle: '0 0 40 40' },
    after: { checkbox: 'drawn', circle: '0 0 48 48' }, checked: true,
  });
  await page.close();
}, 60_000);

/**
 * The variant without the attribute: Material fills its fields and areas
 * (DSGN-designs-share-one-interface §3), the chip is outlined in every design.
 */
const FILLED = { headless: 'outlined', material: 'filled', compact: 'outlined', carbon: 'outlined' } as const;
const VARIANT_OF = {
  'h5-area-checkbox': FILLED, 'h5-area-radio': FILLED, 'h5-field-text': FILLED, 'h5-area-text': FILLED, 'h5-field-number': FILLED, 'h5-field-file': FILLED,
  'h5-select': FILLED, 'h5-field-option': FILLED, 'h5-area-chip': FILLED,
  'h5-chip': { headless: 'outlined', material: 'outlined', compact: 'outlined', carbon: 'outlined' },
} as const;
const GIVEN = { 'h5-area-checkbox': 'outlined', 'h5-field-text': 'outlined', 'h5-select': 'outlined', 'h5-chip': 'elevated' } as const;

// Verifies: ARCH-framework-and-designs, DSGN-designs-share-one-interface
test.skipIf(!browser)('the values take the variant of the installed design, or their own headless, and keep the one the page gives', async () => {
  const tags = Object.keys(VARIANT_OF), given = Object.entries(GIVEN);
  for (const design of LOOKS) {
    const page = await open(design, [...tags.map((t) => `<${t} class="plain" label="A"><option>X</option></${t}>`), ...given.map(([t, v]) => `<${t} class="given" variant="${v}" label="B"><option>Y</option></${t}>`)].join(''));
    const got = await page.evaluate(() => [...document.querySelectorAll('.plain, .given')].map((e) => [(e as Element & { variant: string }).variant, e.getAttribute('variant')]));
    expect({ design, got }).toEqual({ design, got: [...tags.map((t) => VARIANT_OF[t as keyof typeof VARIANT_OF][design]), ...given.map(([, v]) => v)].map((v) => [v, v]) });
    await page.close();
  }
}, 60_000);

test.skipIf(!browser)('a circular progress takes the circle of its design when its slot comes later, as in tabs, in Compact and Chromium', async () => {
  const page = await open('compact', '<div id="host"><h5-progress id="p" variant="circular" value="30" aria-label="Sync"></h5-progress></div>');
  const width = () => page.evaluate(() => document.querySelector('#p')!.shadowRoot!.querySelector('circle')!.getAttribute('stroke-width'));
  const own = await width();
  // In a host without a slot nothing has a style; a new element then reads none.
  await page.evaluate(() => {
    const host = document.querySelector('#host')!;
    host.attachShadow({ mode: 'open' });
    host.innerHTML = '<h5-progress id="p" variant="circular" value="30" aria-label="Sync"></h5-progress>';
  });
  await page.evaluate(() => (document.querySelector('#p') as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete);
  expect(await width()).not.toBe(own);
  await page.evaluate(() => { document.querySelector('#host')!.shadowRoot!.innerHTML = '<slot></slot>'; });
  await page.waitForFunction((want) => document.querySelector('#p')!.shadowRoot!.querySelector('circle')!.getAttribute('stroke-width') === want, own, { timeout: 5000 });
  await page.close();
}, 60_000);

// Verifies: ARCH-design-entry-shape
test.skipIf(!browser)('a circular progress keeps the circle of its design when it renders while detached', async () => {
  // Compact draws a circle of 20 px, headless one of 40 px.
  const page = await open('compact', '<div id="home"><h5-progress id="p" variant="circular" value="30" aria-label="Sync"></h5-progress></div>');
  const got = await page.evaluate(async () => {
    type Facet = HTMLElement & { updateComplete: Promise<unknown>; value: number };
    const progress = document.querySelector<Facet>('#p')!, svg = () => progress.shadowRoot!.querySelector('svg')!;
    const before = svg().getAttribute('viewBox');
    progress.remove();
    progress.value = 70;
    await progress.updateComplete;
    // It rendered the new value while detached, and drew that render in the circle of the design.
    const detached = { box: svg().getAttribute('viewBox'), dasharray: svg().querySelector('[part="active"]')!.getAttribute('stroke-dasharray') };
    document.querySelector('#home')!.append(progress);
    await progress.updateComplete;
    return { before, detached, after: svg().getAttribute('viewBox') };
  });
  expect(got).toEqual({ before: '0 0 20 20', detached: { box: '0 0 20 20', dasharray: '70 100' }, after: '0 0 20 20' });
  await page.close();
}, 60_000);
