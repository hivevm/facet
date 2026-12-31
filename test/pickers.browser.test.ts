/**
 * Date, date range, time and color fields with their pickers on the design plugin in a real browser
 * (ARCH-framework-and-designs): headless without a design, with their parts, keys, form values and
 * names, and the glyphs in place of the icons of a design; and in each design the flow its options
 * choose (§8): whether a picker confirms, whether it opens modally, and the look of Cancel and OK.
 */
import { expect, test } from 'bun:test';
import { DESIGNS, browser, engines, open } from './browser/page';

const BODY = `<form id="f">
  <h5-field-date id="d" name="d" label="Day" value="2026-03-10" locale="en-US"></h5-field-date>
  <h5-field-date-range id="r" name="r" label="Trip" start="2026-03-02" end="2026-03-04" locale="en-US"></h5-field-date-range>
  <h5-field-time id="t" name="t" label="Alarm" value="07:30" locale="de-DE"></h5-field-time>
  <h5-field-color id="c" name="c" label="Tint" value="#336699"></h5-field-color>
</form>`;
const COMPONENTS = ['d', 'r', 't', 'c'];

// Verifies: ARCH-framework-and-designs, ACC-wcag-in-the-framework
test.skipIf(!browser)('without a design the date, date range, time and color fields render headless with their pickers, their parts, keys and form values in every browser, and their names in Chromium', async () => {
  for (const engine of engines) {
    const page = await open('headless', BODY, engine);
    const parts = await page.evaluate((ids) => Object.fromEntries(ids.map((id) => [id,
      [...new Set([...document.querySelector(`#${id}`)!.shadowRoot!.querySelectorAll('[part]')].flatMap((e) => e.getAttribute('part')!.split(' ')).filter(Boolean))].sort()])), COMPONENTS);
    expect({ engine, parts }).toEqual({ engine, parts: {
      d: ['button', 'calendar', 'clear', 'clear-icon', 'day', 'field', 'header', 'icon', 'input', 'label', 'leading', 'month', 'panel', 'picker', 'selected', 'support', 'title', 'tooltip', 'weekday'],
      r: ['between', 'button', 'calendar', 'cell', 'clear', 'clear-icon', 'day', 'end', 'field', 'header', 'icon', 'input', 'label', 'leading', 'month', 'panel', 'picker', 'selected', 'separator', 'start', 'support', 'title', 'tooltip', 'weekday'],
      t: ['actions', 'button', 'center', 'clear', 'clear-icon', 'clock', 'covered', 'current', 'dial', 'field', 'handle', 'headline', 'icon', 'input', 'label', 'leading', 'mode', 'number', 'numbers', 'panel', 'picker', 'separator', 'support', 'tooltip', 'track', 'unit'],
      c: ['actions', 'button', 'clear', 'clear-icon', 'current', 'field', 'footer', 'hex', 'input', 'label', 'leading', 'model', 'models', 'number', 'panel', 'picker', 'preview', 'slider', 'support', 'swatch', 'tooltip'],
    } });

    // The date field: ArrowDown opens the calendar beside it, a day is taken at once, without OK.
    await page.locator('#d input').focus();
    await page.keyboard.press('ArrowDown');
    const calendar = await page.locator('#d').evaluate((e) => {
      const root = e.shadowRoot!, day = root.querySelector('[part~="day"]')!.getBoundingClientRect();
      return { open: root.querySelector('[part="panel"]')!.matches(':popover-open'), actions: !!root.querySelector('[part="actions"]'),
        day: day.width >= 24 && day.height >= 24, glyphs: [...root.querySelectorAll('[part="month"] svg')].map((s) => s.textContent!.trim()) };
    });
    expect({ engine, calendar }).toEqual({ engine, calendar: { open: true, actions: false, day: true, glyphs: ['‹', '›'] } });
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');

    // The date range: the start, then the end, in one calendar. Its days are framed above and
    // below by borders, which forced colors keep. The keys give the same range as before the
    // design plugin: Enter on the end day keeps the end the field had (see the hand-off).
    await page.locator('#r input#start').focus();
    await page.keyboard.press('ArrowDown');
    const between = await page.locator('#r').evaluate((e) => getComputedStyle(e.shadowRoot!.querySelector('[part~="cell"][part~="between"]')!).borderTopStyle);
    expect({ engine, between }).toEqual({ engine, between: 'solid' });
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');

    // The time field: the dial, then OK, filled; Cancel outlined; the mode button shows a glyph;
    // the current unit is underlined in a double border, not ringed as the focus.
    await page.locator('#t input').focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');
    const time = await page.locator('#t').evaluate((e) => {
      const root = e.shadowRoot!;
      return { buttons: [...root.querySelectorAll('[part="actions"] h5-button')].map((b) => b.getAttribute('variant')),
        mode: root.querySelector('[part="mode"] svg')!.textContent!.trim(), modal: root.querySelector('[part="panel"]')!.matches(':modal'),
        unit: ((s) => [s.textDecorationLine, s.borderTopStyle])(getComputedStyle(root.querySelector('[part~="unit"][part~="current"]')!)) };
    });
    expect({ engine, time }).toEqual({ engine, time: { buttons: ['outlined', 'filled'], mode: '⌨', modal: false, unit: ['underline', 'double'] } });
    await page.locator('#t [part="actions"] h5-button').nth(1).click();

    // The color field: a slider of the picker, Enter takes the color.
    await page.locator('#c button[aria-haspopup]').click();
    // The current model is bold and underlined; the focus rings it outside, apart from that.
    const model = () => page.locator('#c').evaluate((e) => {
      const s = getComputedStyle(e.shadowRoot!.querySelector('[part~="model"][part~="current"]')!);
      return [s.textDecorationLine, s.outlineStyle, s.outlineOffset];
    });
    expect({ engine, current: (await model()).slice(0, 2) }).toEqual({ engine, current: ['underline', 'none'] });
    await page.locator('#c [part~="model"][part~="current"]').focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    expect({ engine, focused: await model() }).toEqual({ engine, focused: ['underline', 'solid', '2px'] });
    await page.locator('#c [part="slider"]').first().focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');

    const form = await page.evaluate(() => [...new FormData(document.querySelector('form')!)].map(([k, v]) => `${k}=${v}`));
    expect({ engine, form }).toEqual({ engine, form: ['d=2026-03-11', 'r=2026-03-03', 'r=2026-03-04', 't=08:30', 'c=#336499'] });

    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page);
      const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { role?: { value: string }; name?: { value: string }; ignored?: boolean }[] };
      const named = (role: string) => nodes.filter((n) => !n.ignored && n.role?.value === role).map((n) => n.name?.value).sort();
      expect({ textbox: named('textbox'), button: named('button') }).toEqual({
        textbox: ['Alarm', 'Day', 'Tint', 'Trip End date', 'Trip Start date'],
        button: ['Choose color', 'Choose date', 'Choose dates', 'Choose time', 'Clear', 'Clear', 'Clear', 'Clear'],
      });
    }
    await page.close();
  }
}, 120_000);

/**
 * The flow each design chooses by its options: Material confirms a day with OK and opens the time
 * picker modally; Compact and Carbon take a day at once and open it beside the field. And the look
 * of Cancel and OK.
 */
const FLOW = {
  material: { confirms: true, modal: true, buttons: ['text', 'text'] },
  compact: { confirms: false, modal: false, buttons: ['outlined', 'filled'] },
  carbon: { confirms: false, modal: false, buttons: ['tonal', 'filled'] },
} as const;

// Verifies: ARCH-framework-and-designs
test.skipIf(!browser)('each design chooses by its options whether a picker confirms and opens modally, and the look of Cancel and OK; the framework holds the flow', async () => {
  for (const design of DESIGNS) {
    const page = await open(design, '<h5-field-date id="d" label="Day" value="2026-03-10"></h5-field-date><h5-field-time id="t" label="Alarm" value="07:30"></h5-field-time>');
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.locator('#d input').focus();
    await page.keyboard.press('ArrowDown');
    const confirms = await page.locator('#d').evaluate((e) => !!e.shadowRoot!.querySelector('[part="actions"]'));
    await page.keyboard.press('Escape');
    await page.locator('#t input').focus();
    await page.keyboard.press('ArrowDown');
    const time = await page.locator('#t').evaluate((e) => ({
      modal: e.shadowRoot!.querySelector('[part="panel"]')!.matches(':modal'),
      buttons: [...e.shadowRoot!.querySelectorAll('[part="actions"] h5-button')].map((b) => b.getAttribute('variant')),
    }));
    expect({ design, confirms, ...time }).toEqual({ design, ...FLOW[design] } as never);
    await page.keyboard.press('Escape');
    // In a narrow window, Material opens the calendar as a modal dialog (option narrow).
    await page.setViewportSize({ width: 500, height: 900 });
    await page.locator('#d input').focus();
    await page.keyboard.press('ArrowDown');
    const narrow = await page.locator('#d').evaluate((e) => e.shadowRoot!.querySelector('[part="panel"]')!.matches(':modal'));
    expect({ design, narrow }).toEqual({ design, narrow: design === 'material' });
    await page.close();
  }
}, 60_000);

// Verifies: ACC-wcag-in-the-framework
test.skipIf(!browser)('without a design, a disabled time picker draws its hand in GrayText and the number it covers in Canvas, and a covered number out of range stays HighlightText, in every engine', async () => {
  const lit: string[] = [];
  for (const engine of engines) {
    // Dark, as in light every engine gives Canvas the same white as HighlightText.
    const page = await open('headless', `<style>:root { color-scheme: dark; }</style><h5-field-time id="t" label="T" value="07:30" disabled></h5-field-time>
      <h5-field-time id="o" label="O" value="07:30" min="08:00"></h5-field-time><span id="GrayText" style="color: GrayText">x</span>
      <span id="HighlightText" style="color: HighlightText">x</span><span id="Canvas" style="color: Canvas">x</span>`, engine);
    const got = await page.evaluate(() => {
      const system = (name: string) => getComputedStyle(document.querySelector(`#${name}`)!).color;
      const checks: [string, string, string, 'color' | 'backgroundColor', string][] = [
        ['hand', '#t', '[part="handle"]', 'backgroundColor', 'GrayText'], ['center', '#t', '[part="center"]', 'backgroundColor', 'GrayText'],
        ['track', '#t', '[part="track"]', 'backgroundColor', 'GrayText'], ['covered', '#t', '[part="covered"] [part="number"]', 'color', 'Canvas'],
        ['covered out of range', '#o', '[part="covered"] [part="number"].disabled', 'color', 'HighlightText'],
      ];
      return checks.flatMap(([name, host, selector, property, expected]) => {
        const part = document.querySelector(host)!.shadowRoot!.querySelector(selector);
        if (!part) return [`${name}: missing`];
        const got = getComputedStyle(part)[property];
        return got === system(expected) ? [] : [`${name}: ${got}`];
      });
    });
    lit.push(...got.map((g) => `${engine} ${g}`));
    await page.close();
  }
  expect(lit).toEqual([]);
}, 60_000);
