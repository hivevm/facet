/**
 * Text, number and file fields and areas, and the chip, on the design plugin in a real browser
 * (ARCH-framework-and-designs): headless without a design, with their parts, keys, form values and
 * names; an error, the focus and a selected chip shown by shape; and the icons of a design installed
 * later.
 */
import { expect, test } from 'bun:test';
import { browser, engines, open } from './browser/page';

const BODY = `<form id="f">
  <h5-field-text id="t" name="t" label="Name" prefix-text="@" maxlength="10"></h5-field-text>
  <h5-area-text id="a" name="a" label="Notes"></h5-area-text>
  <h5-field-number id="n" name="n" label="Count" value="5"></h5-field-number>
  <h5-field-file id="ff" name="ff" label="Attachment"></h5-field-file>
  <h5-area-file id="af" name="af" label="Files" multiple></h5-area-file>
  <h5-chip id="c" name="c" selectable selected value="v">Vegan</h5-chip>
</form>`;
const COMPONENTS = ['t', 'a', 'n', 'ff', 'af', 'c'];
type Facet = HTMLElement & { updateComplete: Promise<unknown>; error: string };

// Verifies: ARCH-framework-and-designs, ACC-wcag-in-the-framework
test.skipIf(!browser)('without a design the text, number and file fields and areas and the chip render headless, with their parts, keys and form values in every browser, and their names in Chromium', async () => {
  for (const engine of engines) {
    const page = await open('headless', BODY, engine);
    await page.evaluate(() => { document.body.style.color = 'rgb(10, 20, 30)'; });
    const parts = await page.evaluate((ids) => Object.fromEntries(ids.map((id) => [id,
      [...new Set([...document.querySelector(`#${id}`)!.shadowRoot!.querySelectorAll('[part]')].flatMap((e) => e.getAttribute('part')!.split(' ')))].sort()])), COMPONENTS);
    expect({ engine, parts }).toEqual({ engine, parts: {
      t: ['counter', 'field', 'input', 'label', 'leading', 'prefix', 'support'], a: ['field', 'input', 'label', 'support'],
      n: ['clear', 'clear-icon', 'field', 'input', 'label', 'leading', 'support', 'tooltip'],
      ff: ['button', 'field', 'icon', 'input', 'label', 'leading', 'support', 'tooltip'], af: ['button', 'choose', 'field', 'files', 'hint', 'icon', 'input', 'label', 'support', 'zone'],
      c: ['action', 'container', 'icon', 'label'],
    } });

    // The box of a field is in the color of the text; the focus rings it, an error doubles it,
    // read-only dashes it.
    const box = (id: string) => page.evaluate((id) => {
      const s = getComputedStyle(document.querySelector(id)!.shadowRoot!.querySelector('[part="field"]')!, '::before');
      return [s.borderTopColor, s.borderTopStyle, s.outlineStyle];
    }, id);
    expect({ engine, box: await box('#t') }).toEqual({ engine, box: ['rgb(10, 20, 30)', 'solid', 'none'] });
    await page.evaluate(async () => { const n = document.querySelector<Facet>('#n')!; n.error = 'Too many'; await n.updateComplete; });
    expect({ engine, error: (await box('#n'))[1] }).toEqual({ engine, error: 'double' });
    await page.evaluate(async () => { const n = document.querySelector<Facet>('#n')!; n.error = ''; await n.updateComplete; });
    await page.evaluate(async () => { const t = document.querySelector<Facet>('#t')!; t.toggleAttribute('readonly', true); await t.updateComplete; });
    expect({ engine, readOnly: (await box('#t'))[1] }).toEqual({ engine, readOnly: 'dashed' });
    await page.evaluate(async () => { const t = document.querySelector<Facet>('#t')!; t.removeAttribute('readonly'); await t.updateComplete; });

    // Keys: typing, the clear button of 24 px, an arrow steps the number.
    await page.locator('#t input').focus();
    expect({ engine, focus: (await box('#t'))[2] }).toEqual({ engine, focus: 'solid' });
    await page.keyboard.type('Ann');
    const clear = page.locator('#t [part="clear"]');
    const size = await clear.evaluate((e) => { const r = e.getBoundingClientRect(); return [r.width >= 24, r.height >= 24, getComputedStyle(e, '::before').content]; });
    expect({ engine, size }).toEqual({ engine, size: [true, true, '"×"'] });
    await clear.click();
    await page.keyboard.type('Bo');
    await page.locator('#a textarea').focus();
    await page.keyboard.type('Hi');
    await page.locator('#n input').focus();
    await page.keyboard.press('ArrowUp');
    await page.locator('#ff input[type="file"]').setInputFiles({ name: 'cv.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') });
    await page.locator('#af input[type="file"]').setInputFiles([
      { name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('a') }, { name: 'b.txt', mimeType: 'text/plain', buffer: Buffer.from('b') }]);
    // Delete removes the chip of a file in the area.
    await page.locator('#af h5-chip').first().locator('[part="remove"]').focus();
    await page.keyboard.press('Delete');
    const form = await page.evaluate(() => [...new FormData(document.querySelector('form')!)].map(([k, v]) => `${k}=${typeof v === 'string' ? v : v.name}`));
    expect({ engine, form }).toEqual({ engine, form: ['t=Bo', 'a=Hi', 'n=6', 'ff=cv.pdf', 'af=b.txt', 'c=v'] });

    // The selected chip shows a check before its label drawn by its shape, the remove button a cross
    // on a target of 24 px; a file chip without the icon of a design leaves no room for one.
    const marks = await page.evaluate(() => [
      ((s) => [s.content, s.borderBottomStyle])(getComputedStyle(document.querySelector('#c')!.shadowRoot!.querySelector('[part="action"]')!, '::before')),
      getComputedStyle(document.querySelector('#af')!.shadowRoot!.querySelector('h5-chip')!.shadowRoot!.querySelector('[part="remove"]')!, '::before').content,
      ((r) => r.width >= 24 && r.height >= 24)(document.querySelector('#af')!.shadowRoot!.querySelector('h5-chip')!.shadowRoot!.querySelector('[part="remove"]')!.getBoundingClientRect()),
      getComputedStyle(document.querySelector('#af')!.shadowRoot!.querySelector('h5-chip')!.shadowRoot!.querySelector('span[part="icon"]')!).display,
    ]);
    expect({ engine, marks }).toEqual({ engine, marks: [['""', 'solid'], '"×"', true, 'none'] });

    // The chip grows with the font size of the page, its frame does not cut the text.
    const tall = await page.evaluate(async () => {
      const c = document.querySelector<Facet>('#c')!; c.style.fontSize = '40px';
      const height = c.shadowRoot!.querySelector('[part="container"]')!.getBoundingClientRect().height;
      c.style.fontSize = '';
      return height > 40;
    });
    expect({ engine, tall }).toEqual({ engine, tall: true });

    // Space deselects the chip, which then sends nothing.
    await page.locator('#c [part="action"]').focus();
    await page.keyboard.press(' ');
    expect({ engine, chip: await page.evaluate(() => new FormData(document.querySelector('form')!).has('c')) }).toEqual({ engine, chip: false });

    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page);
      const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { role?: { value: string }; name?: { value: string }; ignored?: boolean }[] };
      const named = (role: string) => nodes.filter((n) => !n.ignored && n.role?.value === role).map((n) => n.name?.value).sort();
      expect({ textbox: named('textbox'), spinbutton: named('spinbutton'), button: named('button') }).toEqual({
        textbox: ['Name', 'Notes'], spinbutton: ['Count'],
        button: ['Attachment Choose file', 'Choose files', 'Clear', 'Clear', 'Clear', 'Clear', 'Remove b.txt 1 byte', 'Vegan'],
      });
    }
    await page.close();
  }
}, 120_000);

// Verifies: ARCH-framework-and-designs
test.skipIf(!browser)('the icons of a design installed later take effect in the fields, the value stays', async () => {
  const page = await open('headless', '<h5-field-text id="t" label="A" value="x"></h5-field-text><h5-field-file id="ff" label="B"></h5-field-file>');
  const got = await page.evaluate(async () => {
    const { install } = await import('/headless/facet.js' as string) as { install: (design: object) => void };
    const icon = (id: string, part: string) => document.querySelector(id)!.shadowRoot!.querySelector(`[part="${part}"]`)!.textContent!.trim();
    const view = () => ({ clear: icon('#t', 'clear-icon'), choose: icon('#ff', 'icon') });
    const before = view();
    install({ 'field-text': { styles: [], icons: { clear: 'x' } }, 'field-file': { styles: [], icons: { choose: 'pick' } } });
    await Promise.all([...document.querySelectorAll<Facet>('#t, #ff')].map((e) => e.updateComplete));
    return { before, after: view(), value: (document.querySelector('#t') as HTMLElement & { value: string }).value };
  });
  expect(got).toEqual({ before: { clear: '', choose: '' }, after: { clear: 'x', choose: 'pick' }, value: 'x' });
  await page.close();
}, 60_000);
