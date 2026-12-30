/**
 * Tooltip, snackbar, tag and theme editor on the design plugin in a real browser
 * (ARCH-framework-and-designs): headless without a design, with their parts, keys and names; glyphs
 * in place of the icons; and the options of a design reaching them.
 */
import { expect, test } from 'bun:test';
import { browser, engines, open } from './browser/page';

const BODY = `<h5-tooltip id="tt" text="Saves the draft"><button id="save">Save</button></h5-tooltip>
<h5-tag id="g" tone="success" dot>Running</h5-tag>
<h5-snackbar id="s"></h5-snackbar>
<h5-theme-editor id="e" label="Colors"></h5-theme-editor>`;
const COMPONENTS = ['tt', 'g', 'e'];
type Snackbar = HTMLElement & { show(message: string, options?: { action?: string }): void; updateComplete: Promise<unknown> };

// Verifies: ARCH-framework-and-designs, ACC-wcag-in-the-framework
test.skipIf(!browser)('without a design the tooltip, snackbar, tag and theme editor render headless, with their parts and keys in every browser, and their names in Chromium', async () => {
  for (const engine of engines) {
    const page = await open('headless', BODY, engine);
    await page.setViewportSize({ width: 900, height: 700 });
    await page.waitForTimeout(200);
    const parts = await page.evaluate((ids) => Object.fromEntries(ids.map((id) => [id,
      [...new Set([...document.querySelector(`#${id}`)!.shadowRoot!.querySelectorAll('[part]')].flatMap((e) => e.getAttribute('part')!.split(' ')))].sort()])), COMPONENTS);
    expect({ engine, parts }).toEqual({ engine, parts: {
      tt: ['anchor', 'tooltip'],
      g: ['dot', 'label', 'success', 'tag'],
      e: ['actions', 'derive', 'field', 'file', 'image', 'label', 'palette', 'palettes', 'probe', 'reset', 'reset-all', 'source', 'status', 'tone', 'tones'],
    } });

    // The tooltip shows on the focus of its element, framed in the system colors; Escape hides it.
    await page.locator('#save').focus();
    await page.waitForTimeout(100);
    const tip = () => page.locator('#tt').evaluate((e) => ((t) => [t.matches(':popover-open'), getComputedStyle(t).borderTopStyle])(e.shadowRoot!.querySelector('[part="tooltip"]')!));
    expect({ engine, tip: await tip() }).toEqual({ engine, tip: [true, 'solid'] });
    await page.keyboard.press('Escape');
    expect({ engine, gone: (await tip())[0] }).toEqual({ engine, gone: false });

    // The tag is framed in the color of the text, the dot in it.
    const tag = await page.locator('#g').evaluate((e) => ((t) => [getComputedStyle(t).borderTopStyle, getComputedStyle(t).borderTopColor === getComputedStyle(t).color])(e.shadowRoot!.querySelector('[part~="tag"]')!));
    expect({ engine, tag }).toEqual({ engine, tag: ['solid', true] });

    // The snackbar: framed at the foot of the window, its close button a glyph of 24 px at least.
    await page.evaluate(async () => { const s = document.querySelector<Snackbar>('#s')!; s.show('Saved', { action: 'Undo' }); await s.updateComplete; });
    const snack = await page.locator('#s').evaluate((e) => {
      const root = e.shadowRoot!, c = root.querySelector('[part="container"]')!, close = root.querySelector('[part="close"]')!;
      const r = close.getBoundingClientRect();
      return { open: c.matches(':popover-open'), border: getComputedStyle(c).borderTopStyle, glyph: close.querySelector('svg')!.textContent!.trim(), big: r.width >= 24 && r.height >= 24 };
    });
    expect({ engine, snack }).toEqual({ engine, snack: { open: true, border: 'solid', glyph: '×', big: true } });
    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page);
      type Node = { nodeId: string; childIds?: string[]; role?: { value: string }; name?: { value: string }; ignored?: boolean };
      const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: Node[] };
      const inSnackbar = await page.locator('#s').evaluate((e) => [...e.shadowRoot!.querySelectorAll('[part="action"], [part="close"]')].map((b) => b.getAttribute('aria-label') ?? b.textContent!.trim()));
      // The live region of the snackbar: a status that holds its message.
      const text = (n: Node): string => [n.name?.value ?? '', ...(n.childIds ?? []).map((id) => text(nodes.find((c) => c.nodeId === id)!))].join('');
      const status = nodes.some((n) => !n.ignored && n.role?.value === 'status' && text(n).includes('Saved'));
      expect({ inSnackbar, status, named: inSnackbar.every((name) => nodes.some((n) => !n.ignored && n.role?.value === 'button' && n.name?.value === name)) })
        .toEqual({ inSnackbar: ['Undo', 'Close'], status: true, named: true });
    }
    await page.locator('#s [part="close"]').click();

    // The theme editor: one palette headless; its reset button draws a glyph.
    const editor = await page.locator('#e').evaluate((e) => {
      const root = e.shadowRoot!;
      return { palettes: root.querySelectorAll('[part="palette"]').length, reset: root.querySelector('[part="reset"] svg')!.textContent!.trim() };
    });
    expect({ engine, editor }).toEqual({ engine, editor: { palettes: 1, reset: '↺' } });
    // Its one palette sets --h5-accent on the target, the root of the page, for the page's own CSS.
    const before = await page.evaluate(() => document.documentElement.style.getPropertyValue('--h5-accent'));
    await page.locator('#e').evaluate((e) => { (e as HTMLElement & { value: Record<string, string> }).value = { accent: '#3366cc' }; });
    await page.waitForFunction((was) => ![was, ''].includes(document.documentElement.style.getPropertyValue('--h5-accent')), before);

    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page);
      const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { role?: { value: string }; name?: { value: string }; description?: { value: string }; ignored?: boolean }[] };
      const named = (role: string) => nodes.filter((n) => !n.ignored && n.role?.value === role).map((n) => n.name?.value).sort();
      const save = nodes.find((n) => n.role?.value === 'button' && n.name?.value === 'Save');
      expect({ description: save?.description?.value, button: named('button'), textbox: named('textbox') }).toEqual({
        description: 'Saves the draft',
        button: ['Choose color', 'Choose color', 'Clear', 'Clear', 'From image', 'Reset Accent', 'Reset all colors', 'Save'], textbox: ['Accent', 'Source color'],
      });
    }
    await page.close();
  }
}, 120_000);

// Verifies: ARCH-framework-and-designs
test.skipIf(!browser)('the options and icons of a design reach the snackbar and the theme editor: the look of their buttons and fields, the icon of the image', async () => {
  const page = await open('material', BODY);
  await page.evaluate(async () => { const s = document.querySelector<Snackbar>('#s')!; s.show('Saved', { action: 'Undo' }); await s.updateComplete; });
  const looks = await page.evaluate(() => {
    const look = (e: Element | null) => [e?.getAttribute('variant') ?? null, e?.getAttribute('size') ?? null];
    const s = document.querySelector('#s')!.shadowRoot!, e = document.querySelector('#e')!.shadowRoot!;
    return {
      action: look(s.querySelector('[part="action"]')), field: look(e.querySelector('[part="field"]'))[0],
      resetAll: look(e.querySelector('[part="reset-all"]'))[0], image: look(e.querySelector('[part="image"]'))[0],
      icon: !!e.querySelector('[part="image"] svg[slot="icon"]'),
    };
  });
  expect(looks).toEqual({ action: ['text', 's'], field: 'outlined', resetAll: 'text', image: 'outlined', icon: true });
  await page.close();
}, 60_000);
