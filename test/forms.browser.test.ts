/** Forms in a real browser (ADR 026): a value set by a script reaches the form at once, as with a native control. */
import { expect, test } from 'bun:test';
import { DESIGNS, browser, open } from './browser/page';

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

test.skipIf(!browser)('a value set by a script is valid and sent in the same task, in every design', async () => {
  for (const design of DESIGNS) {
    const page = await open(design, FORM);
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

test.skipIf(!browser)('an element made by a script, with its value set before it is added, is valid at once', async () => {
  const page = await open('compact', '<form></form>');
  const valid = await page.evaluate(() => {
    const form = document.querySelector('form')!, field = document.createElement('h5-field-text') as HTMLElement & { value: string; required: boolean };
    field.required = true;
    field.value = 'Ada';
    form.append(field);
    return form.checkValidity();
  });
  expect(valid).toBe(true);
  await page.close();
}, 60_000);
