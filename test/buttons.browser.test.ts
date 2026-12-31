/**
 * Buttons in a real browser (DSGN-tones-by-meaning, CMP-toggles-and-filled-icon-buttons): a button
 * with text
 * that toggles, a tone for an action that destroys, and the filled icon button, in every design.
 * The colors are compared with the roles of the theme, as the browser resolves them.
 */
import { expect, test } from 'bun:test';
import type { Page } from 'playwright-core';
import { DESIGNS, LOOKS, browser, browsers, open, type Design } from './browser/page';

const SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h18v18H3z"/></svg>';
const settle = (page: Page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve))));

/** The custom property of a role in a design. */
const ROLE: Record<Design, (role: string) => string> = {
  material: (r) => `--md-sys-color-${r}`, compact: (r) => `--h5-compact-${r}`, carbon: (r) => `--h5-carbon-${r}`,
};
/**
 * The error role of labels and icons, and the container and label of a filled button that destroys.
 */
const ERROR: Record<Design, { text: string; container: string; on: string }> = {
  material: { text: 'error', container: 'error', on: 'on-error' },
  compact: { text: 'error', container: 'error-strong', on: 'on-error' },
  carbon: { text: 'text-error', container: 'button-danger-primary', on: 'text-on-color' },
};
/** The colors of an outlined toggle that is on. */
const ON: Record<Design, { container: string; label: string }> = {
  material: { container: 'inverse-surface', label: 'inverse-on-surface' }, compact: { container: 'accent-strong', label: 'on-accent' },
  carbon: { container: 'text-primary', label: 'text-inverse' },
};
/** The container and icon of a filled icon button. */
const FILLED: Record<Design, { container: string; icon: string }> = {
  material: { container: 'primary', icon: 'on-primary' }, compact: { container: 'accent-strong', icon: 'on-accent' },
  carbon: { container: 'button-primary', icon: 'text-on-color' },
};

/**
 * The color of a role as the browser computes it, for comparing with the computed colors of a part.
 */
const role = (page: Page, design: Design, name: string) => page.evaluate((property) => {
  const probe = document.body.appendChild(document.createElement('div'));
  probe.style.color = `var(${property})`;
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}, ROLE[design](name));

/**
 * Background and text color of the part that carries them: the inner button, or the container of an
 * icon button.
 */
const look = (page: Page, selector: string) => page.evaluate((selector) => {
  const host = document.querySelector(selector)!, part = host.shadowRoot!.querySelector('button, [part="container"]')!;
  const style = getComputedStyle(part);
  return { background: style.backgroundColor, color: style.color };
}, selector);

// Verifies: CMP-toggles-and-filled-icon-buttons
test.skipIf(!browser)('a button with toggle is read with its state, flips on a press and fires change, which can keep it, in every design and headless', async () => {
  for (const design of LOOKS) {
    const page = await open(design, `<h5-button id="b" toggle>Remote</h5-button><h5-button id="p">Plain</h5-button>`);
    const state = () => page.evaluate(() => {
      const b = document.querySelector('#b') as HTMLElement & { pressed: boolean };
      return { pressed: b.pressed, attribute: b.hasAttribute('pressed'), aria: b.shadowRoot!.querySelector('button')!.getAttribute('aria-pressed') };
    });
    expect({ design, plain: await page.evaluate(() => document.querySelector('#p')!.shadowRoot!.querySelector('button')!.hasAttribute('aria-pressed')) })
      .toEqual({ design, plain: false });
    expect({ design, ...await state() }).toEqual({ design, pressed: false, attribute: false, aria: 'false' });
    await page.evaluate(() => {
      const w = window as unknown as { changes: boolean[] };
      w.changes = [];
      document.querySelector('#b')!.addEventListener('change', (e) => w.changes.push((e.target as HTMLElement & { pressed: boolean }).pressed));
    });
    await page.locator('#b').click();
    await settle(page);
    expect({ design, ...await state() }).toEqual({ design, pressed: true, attribute: true, aria: 'true' });
    await page.locator('#b button').focus();
    await page.keyboard.press('Space');
    await settle(page);
    expect({ design, ...await state() }).toEqual({ design, pressed: false, attribute: false, aria: 'false' });
    await page.evaluate(() => document.querySelector('#b')!.addEventListener('change', (e) => e.preventDefault()));
    await page.locator('#b').click();
    await settle(page);
    expect({ design, kept: await state(), changes: await page.evaluate(() => (window as unknown as { changes: boolean[] }).changes) })
      .toEqual({ design, kept: { pressed: false, attribute: false, aria: 'false' }, changes: [true, false, true] });
    await page.close();
  }
}, 60_000);

test.skipIf(!browser)('the toggle of a button reaches the accessibility tree as pressed', async () => {
  const page = await open('compact', `<h5-button toggle pressed>Remote</h5-button><h5-icon-button toggle aria-label="Bold">${SVG}</h5-icon-button>`);
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { ignored: boolean; role?: { value: string }; name?: { value: string }; properties?: { name: string; value: { value: unknown } }[] }[] };
  const buttons = nodes.filter((n) => !n.ignored && n.role?.value === 'button')
    .map((n) => [n.name?.value, n.properties?.find((p) => p.name === 'pressed')?.value.value]).sort();
  expect(buttons).toEqual([['Bold', 'false'], ['Remote', 'true']]);
  await page.close();
}, 60_000);

for (const engine of ['chromium', 'firefox', 'webkit'] as const) {
  // Verifies: DSGN-tones-by-meaning, CMP-toggles-and-filled-icon-buttons
  test.skipIf(!browsers[engine])(`${engine}: the tone, the toggle and the filled icon button take the roles of the theme, light and dark, in every design`, async () => {
    for (const design of DESIGNS) for (const mode of ['light', 'dark'] as const) {
      const page = await open(design, `
        <h5-button id="filled" variant="filled" tone="error">Remove</h5-button>
        <h5-button id="outlined" variant="outlined" tone="error">Remove</h5-button>
        <h5-button id="unknown" variant="outlined" tone="danger">Remove</h5-button>
        <h5-button id="plain" variant="outlined">Remove</h5-button>
        <h5-button id="on" variant="outlined" toggle pressed tone="error">Remote</h5-button>
        <h5-button id="disabled" variant="filled" tone="error" disabled>Remove</h5-button>
        <h5-button id="disabled-plain" variant="filled" disabled>Remove</h5-button>
        <h5-icon-button id="icon" tone="error" aria-label="End">${SVG}</h5-icon-button>
        <h5-icon-button id="icon-filled" variant="filled" aria-label="Send">${SVG}</h5-icon-button>
        <h5-icon-button id="icon-filled-error" variant="filled" tone="error" aria-label="Stop">${SVG}</h5-icon-button>`, engine);
      await page.emulateMedia({ colorScheme: mode });
      await settle(page);
      const r = async (name: string) => role(page, design, name), e = ERROR[design];
      const found = {
        filled: await look(page, '#filled'), outlined: (await look(page, '#outlined')).color, unknown: await look(page, '#unknown'),
        on: await look(page, '#on'), disabled: await look(page, '#disabled'), icon: (await look(page, '#icon')).color,
        iconFilled: await look(page, '#icon-filled'), iconFilledError: await look(page, '#icon-filled-error'),
      };
      if (design === 'compact') expect(await page.evaluate(() => getComputedStyle(document.querySelector('#disabled')!.shadowRoot!.querySelector('button')!).opacity)).toBe('0.45');
      expect({ design, mode, ...found }).toEqual({
        design, mode,
        filled: { background: await r(e.container), color: await r(e.on) },
        outlined: await r(e.text),
        // An unknown tone is none; a toggle takes no tone; disabled, a tone looks as any disabled
        // button, in Material and Carbon.
        unknown: await look(page, '#plain'),
        on: { background: await r(ON[design].container), color: await r(ON[design].label) },
        // Compact shows disabled as the whole component at 45 % and keeps its colors, as a toggle
        // that is on keeps its accent.
        disabled: design === 'compact' ? found.filled : await look(page, '#disabled-plain'),
        icon: await r(e.text),
        iconFilled: { background: await r(FILLED[design].container), color: await r(FILLED[design].icon) },
        iconFilledError: { background: await r(design === 'material' ? 'error' : e.container), color: await r(e.on) },
      });
      await page.close();
    }
  }, 60_000);
}

// Verifies: DSGN-tones-by-meaning
test.skipIf(!browser)('an item of a menu with data-tone="error" has its label and icon in the error role, another tone is none, in every design', async () => {
  for (const design of DESIGNS) {
    const page = await open(design, `<h5-menu><h5-button slot="trigger">Actions</h5-button>
      <option value="copy">Copy</option><option value="remove" data-tone="error">Remove</option><option value="x" data-tone="danger">Other</option></h5-menu>`);
    await page.locator('h5-menu h5-button').click();
    await settle(page);
    const colors = await page.evaluate(() => [...document.querySelector('h5-menu')!.shadowRoot!.querySelectorAll('[part="option"]')]
      .map((o) => getComputedStyle(o.querySelector('[part="label"]')!).color));
    expect({ design, colors }).toEqual({ design, colors: [colors[0], await role(page, design, ERROR[design].text), colors[0]] });
    expect({ design, error: colors[1] }).not.toEqual({ design, error: colors[0] });
    await page.close();
  }
}, 60_000);
