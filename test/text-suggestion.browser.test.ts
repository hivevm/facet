/**
 * The suggestion of the text field and the text area in a real browser
 * (CMP-text-completions-and-suggestion): shown in the empty field in the color of the supporting
 * text, its label above it, taken by Tab or the right arrow, dropped by typing, and read as the
 * description of the input.
 */
import { expect, test } from 'bun:test';
import type { Page } from 'playwright-core';
import { LOOKS, browser, engines, open } from './browser/page';

const TAGS = ['h5-field-text', 'h5-area-text'] as const;
const body = TAGS.map((tag, i) => `<${tag} id="s${i}" label="Prompt" supporting="Help" suggestion="Summarize the diff"></${tag}>
  <${tag} id="r${i}" label="Prompt" suggestion="Summarize the diff"></${tag}>
  <${tag} id="d${i}" label="Prompt" suggestion="Summarize the diff" disabled></${tag}>
  <${tag} id="o${i}" label="Prompt" suggestion="Summarize the diff" readonly></${tag}>
  <button id="after${i}">After</button>`).join('\n');

/** The input of a field, as a locator. */
const input = (page: Page, id: string) => page.locator(`#${id}`).locator('.control');
/** What the input shows and holds, and whether it has the focus. */
const state = (page: Page, id: string) => page.locator(`#${id}`).evaluate((host) => {
  const control = host.shadowRoot!.querySelector<HTMLInputElement>('.control')!;
  return { value: control.value, shown: control.placeholder, focused: host.shadowRoot!.activeElement === control };
});

// Verifies: CMP-text-completions-and-suggestion
test.skipIf(!browser)('an empty field shows its suggestion in the color of its supporting text, its label above it; a disabled or read-only one shows none, in every design and headless', async () => {
  const wrong: string[] = [];
  for (const look of LOOKS) {
    const page = await open(look, body);
    for (const i of TAGS.keys()) {
      const got = await page.evaluate((i) => {
        const part = (id: string, name: string) => document.querySelector(`#${id}`)!.shadowRoot!.querySelector<HTMLElement>(name)!;
        const control = part(`s${i}`, '.control') as HTMLInputElement, label = part(`s${i}`, '[part="label"]');
        const top = control.getBoundingClientRect().top + parseFloat(getComputedStyle(control).paddingTop);
        return {
          shown: control.placeholder, color: getComputedStyle(control, '::placeholder').color, support: getComputedStyle(part(`s${i}`, '[part="support"]')).color,
          above: label.getBoundingClientRect().bottom <= top + 1,
          disabled: (part(`d${i}`, '.control') as HTMLInputElement).placeholder, readOnly: (part(`o${i}`, '.control') as HTMLInputElement).placeholder,
        };
      }, i);
      // Without a design, the color is the browser's for a placeholder.
      const expected = { shown: 'Summarize the diff', color: look === 'headless' ? got.color : got.support, above: true, disabled: '', readOnly: '' };
      if (JSON.stringify(got) !== JSON.stringify({ ...got, ...expected })) wrong.push(`${look} ${TAGS[i]}: ${JSON.stringify(got)}`);
    }
    await page.close();
  }
  expect(wrong).toEqual([]);
}, 60_000);

// Verifies: CMP-text-completions-and-suggestion
test.skipIf(!browser)('Tab and the right arrow take the suggestion and fire input, the focus stays, and the next Tab moves it on, in every engine', async () => {
  const wrong: string[] = [];
  for (const engine of engines) {
    const page = await open('headless', body, engine);
    await page.evaluate(() => {
      (window as unknown as { inputs: string[] }).inputs = [];
      document.addEventListener('input', (e) => (window as unknown as { inputs: string[] }).inputs.push((e.target as Element).id));
    });
    for (const i of TAGS.keys()) {
      await input(page, `s${i}`).focus();
      await page.keyboard.press('Tab');
      const tab = await state(page, `s${i}`);
      // On, to the clear button that the value brings.
      await page.keyboard.press('Tab');
      const left = (await state(page, `s${i}`)).focused;
      await input(page, `r${i}`).focus();
      await page.keyboard.press('ArrowRight');
      const arrow = await state(page, `r${i}`);
      const got = { tab, left, arrow };
      const expected = { tab: { value: 'Summarize the diff', shown: '', focused: true }, left: false, arrow: { value: 'Summarize the diff', shown: '', focused: true } };
      if (JSON.stringify(got) !== JSON.stringify(expected)) wrong.push(`${engine} ${TAGS[i]}: ${JSON.stringify(got)}`);
    }
    const inputs = await page.evaluate(() => (window as unknown as { inputs: string[] }).inputs);
    if (JSON.stringify(inputs) !== JSON.stringify(['s0', 'r0', 's1', 'r1'])) wrong.push(`${engine} input: ${JSON.stringify(inputs)}`);
    await page.close();
  }
  expect(wrong).toEqual([]);
}, 60_000);

// Verifies: CMP-text-completions-and-suggestion
test.skipIf(!browser)('a typed character drops the suggestion, it does not come back when the field is emptied, and setting it anew shows it again', async () => {
  const wrong: string[] = [];
  for (const engine of engines) {
    const page = await open('headless', body, engine);
    for (const i of TAGS.keys()) {
      await input(page, `s${i}`).focus();
      await page.keyboard.type('x');
      await page.keyboard.press('Backspace');
      const emptied = await state(page, `s${i}`);
      // The emptied field has no clear button; Tab leaves it.
      await page.keyboard.press('Tab');
      const tab = await page.evaluate(() => document.activeElement?.id);
      await page.locator(`#s${i}`).evaluate(async (host: HTMLElement & { suggestion: string; updateComplete: Promise<unknown> }) => {
        host.suggestion = 'Summarize the diff';
        await host.updateComplete;
      });
      const anew = await state(page, `s${i}`);
      await page.locator(`#r${i}`).evaluate(async (host: HTMLElement & { value: string; updateComplete: Promise<unknown> }) => {
        host.value = 'Set';
        await host.updateComplete;
        host.value = '';
        await host.updateComplete;
      });
      const set = await state(page, `r${i}`);
      // Set anew while the field has a text: deleting it all does not bring the suggestion back.
      await input(page, `s${i}`).fill('Mine');
      await page.locator(`#s${i}`).evaluate(async (host: HTMLElement & { suggestion: string; updateComplete: Promise<unknown> }) => {
        host.suggestion = 'Summarize the diff';
        await host.updateComplete;
      });
      await input(page, `s${i}`).focus();
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.press('Backspace');
      const deleted = await state(page, `s${i}`);
      const got = { emptied: emptied.shown, tab, anew: anew.shown, set: set.shown, deleted: [deleted.value, deleted.shown] };
      const expected = { emptied: '', tab: `r${i}`, anew: 'Summarize the diff', set: '', deleted: ['', ''] };
      if (JSON.stringify(got) !== JSON.stringify(expected)) wrong.push(`${engine} ${TAGS[i]}: ${JSON.stringify(got)}`);
    }
    await page.close();
  }
  expect(wrong).toEqual([]);
}, 60_000);

// Verifies: CMP-text-completions-and-suggestion
test.skipIf(!browser)('the input is described by the suggestion after its supporting text, in Chromium', async () => {
  const page = await open('material', body);
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { ignored: boolean; role?: { value: string }; description?: { value: string } }[] };
  await cdp.detach();
  const described = nodes.filter((n) => !n.ignored && n.role?.value === 'textbox').map((n) => n.description?.value ?? '');
  expect(described.filter((d) => d.includes('Suggestion'))).toEqual([
    'Help Suggestion: Summarize the diff. Tab takes it.', 'Suggestion: Summarize the diff. Tab takes it.',
    'Help Suggestion: Summarize the diff. Tab takes it.', 'Suggestion: Summarize the diff. Tab takes it.',
  ]);
  await page.close();
}, 30_000);
