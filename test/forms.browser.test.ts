/**
 * Forms in a real browser (ARCH-form-value-at-once): a value set by a script reaches the form at
 * once, as with a native control.
 */
import { expect, test } from 'bun:test';
import { LOOKS, engines, open } from './browser/page';

const FORM = `<form>
  <h5-field-text name="name" label="Name" required></h5-field-text>
  <h5-field-number name="count" label="Count" required></h5-field-number>
  <h5-select name="fruit" label="Fruit" required><option value="">None</option><option value="apple">Apple</option></h5-select>
  <h5-checkbox name="ok" value="yes" required>OK</h5-checkbox>
  <h5-switch name="on" value="1">On</h5-switch>
  <h5-slider name="level" label="Level" value="10"></h5-slider>
  <h5-area-checkbox name="extras" label="Extras" required><option value="a">A</option><option value="b">B</option></h5-area-checkbox>
  <h5-field-date name="day" label="Day" required></h5-field-date>
</form>`;

// Verifies: ARCH-form-value-at-once, G-2, Q-3
test.skipIf(!engines.length)('a value set by a script is valid and sent in the same task, in every design, headless and browser', async () => {
  for (const engine of engines) for (const design of LOOKS) {
    const page = await open(design, FORM, engine);
    const result = await page.evaluate(() => {
      const form = document.querySelector('form')!, sent: string[][][] = [];
      form.addEventListener('submit', (e) => { e.preventDefault(); sent.push([...new FormData(form)] as string[][]); });
      const set = (tag: string, key: string, value: unknown) => { (document.querySelector(tag) as unknown as Record<string, unknown>)[key] = value; };
      const before = form.checkValidity();
      set('h5-field-text', 'value', 'Ada'); set('h5-field-number', 'value', '3'); set('h5-select', 'value', 'apple'); set('h5-checkbox', 'checked', true);
      set('h5-switch', 'checked', true); set('h5-slider', 'value', 42); set('h5-area-checkbox', 'value', ['b']); set('h5-field-date', 'value', '2026-12-28');
      const after = form.checkValidity();
      form.requestSubmit();
      set('h5-field-text', 'value', '');
      return { before, after, sent, emptied: form.checkValidity() };
    });
    expect(result).toEqual({
      before: false, after: true, emptied: false,
      sent: [[['name', 'Ada'], ['count', '3'], ['fruit', 'apple'], ['ok', 'yes'], ['on', '1'], ['level', '42'], ['extras', 'b'], ['day', '2026-12-28']]],
    });
    await page.close();
  }
}, 60_000);

// Verifies: ARCH-form-value-at-once
test.skipIf(!engines.length)('an element made by a script, with its value set before it is added, is valid at once, in every browser', async () => {
  for (const engine of engines) {
    const page = await open('compact', '<form></form>', engine);
    const valid = await page.evaluate(() => {
      const form = document.querySelector('form')!, field = document.createElement('h5-field-text') as HTMLElement & { value: string; required: boolean };
      field.required = true;
      field.value = 'Ada';
      form.append(field);
      return form.checkValidity();
    });
    expect(valid).toBe(true);
    await page.close();
  }
}, 60_000);

// Verifies: CMP-read-only-and-hints
test.skipIf(!engines.length)('read-only: focusable, read-only for screen readers, sent, and not checked, in every design and browser (CMP-read-only-and-hints)', async () => {
  for (const engine of engines) for (const design of LOOKS) {
    const page = await open(design, `<form><h5-field-text name="key" label="Key" readonly value="k-1"></h5-field-text>
      <h5-field-text name="empty" label="Empty" readonly required></h5-field-text><h5-field-date name="day" label="Day" readonly value="2026-12-28"></h5-field-date>
      <h5-area-text name="notes" label="Notes" readonly value="Text"></h5-area-text></form>`, engine);
    await page.focus('h5-field-text');
    await page.keyboard.type('x');
    const result = await page.evaluate(() => {
      const form = document.querySelector('form')!, field = document.querySelector('h5-field-text')!, input = field.shadowRoot!.querySelector('input')!;
      const date = document.querySelector('h5-field-date')!.shadowRoot!;
      return { focused: field.shadowRoot!.activeElement === input, readOnly: input.readOnly, valid: form.checkValidity(), sent: [...new FormData(form)],
        buttons: date.querySelectorAll('[part="field"] button').length, textarea: document.querySelector('h5-area-text')!.shadowRoot!.querySelector('textarea')!.readOnly };
    });
    expect(result).toEqual({ focused: true, readOnly: true, valid: true, sent: [['key', 'k-1'], ['empty', ''], ['day', '2026-12-28'], ['notes', 'Text']], buttons: 0, textarea: true });
    // The accessibility tree only in Chromium.
    if (engine !== 'chromium') { await page.close(); continue; }
    const cdp = await page.context().newCDPSession(page);
    const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { name?: { value: string }; properties?: { name: string; value: { value: unknown } }[] }[] };
    expect(nodes.find((n) => n.name?.value === 'Key' && n.properties?.length)?.properties?.find((p) => p.name === 'readonly')?.value.value).toBe(true);
    await page.close();
  }
}, 60_000);

// Verifies: CMP-read-only-and-hints
test.skipIf(!engines.length)('pattern: a value that does not match keeps the form from being sent, and the field says why, in every browser (CMP-read-only-and-hints)', async () => {
  for (const engine of engines) {
    const page = await open('compact', `<form><h5-field-text name="id" label="Id" pattern="[a-z0-9]+" title="lowercase letters and digits"
      spellcheck="false" autocapitalize="off" autocomplete="username" inputmode="email"></h5-field-text></form>`, engine);
    await page.evaluate(() => {
      (window as unknown as { sent: number }).sent = 0;
      document.querySelector('form')!.addEventListener('submit', (e) => { e.preventDefault(); (window as unknown as { sent: number }).sent++; });
    });
    await page.focus('h5-field-text');
    await page.keyboard.type('Not valid');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    const result = await page.evaluate(async () => {
      const form = document.querySelector('form')!, field = document.querySelector('h5-field-text') as HTMLElement & { value: string; updateComplete: Promise<unknown> };
      const input = field.shadowRoot!.querySelector('input')!, sentBefore = (window as unknown as { sent: number }).sent;
      await field.updateComplete;
      const support = field.shadowRoot!.querySelector('[part="support"]')!.textContent!.trim();
      const hints = ['spellcheck', 'autocapitalize', 'autocomplete', 'inputmode'].map((name) => input.getAttribute(name));
      field.value = 'valid1';
      form.requestSubmit();
      return { sentBefore, sent: (window as unknown as { sent: number }).sent, support, hints };
    });
    expect(result).toEqual({ sentBefore: 0, sent: 1, support: 'Match the requested format: lowercase letters and digits', hints: ['false', 'off', 'username', 'email'] });
    await page.close();
  }
}, 60_000);
