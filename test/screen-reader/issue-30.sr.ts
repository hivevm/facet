/**
 * The screen reader check of issue #30, with the screen reader of the machine: VoiceOver on macOS, NVDA on Windows (ADR 034).
 * Each item of items.ts, in each design: the screen reader starts on the button "Start", the steps are done with its keys,
 * and what it said has to match the expectations of the item. What it said is written to test-results/screen-reader-phrases.md,
 * which the workflow shows as its summary: the wording is for a person to read, the patterns check only what matters.
 * FACET_DESIGNS=compact,carbon limits the designs.
 */
import { appendFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { screenReaderTest as test } from '@guidepup/playwright';
import { expect } from '@playwright/test';
import { DESIGNS, ITEMS, type Item } from './items';

/** Hints too: VoiceOver reads a description as a hint, after the name. */
test.use({ screenReaderStartOptions: { capture: true } });

const REPORT = fileURLToPath(new URL('../../test-results/screen-reader-phrases.md', import.meta.url));
const designs = DESIGNS.filter((d) => !process.env.FACET_DESIGNS || process.env.FACET_DESIGNS.split(',').includes(d));
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Whether the phrases meet an expectation: one phrase matches, or, for an order across phrases, all of them in a row. */
function meets(phrases: string[], e: Item['expect'][number]) {
  const all = phrases.join('\n');
  return 'said' in e ? phrases.some((p) => e.said.test(p)) || e.said.test(all) : !phrases.some((p) => e.notSaid.test(p));
}

for (const design of designs) for (const item of ITEMS) {
  test(`${design}: ${item.id}. ${item.title}`, async ({ page, screenReader }, info) => {
    await page.goto(`/${design}/${item.id}.html`, { waitUntil: 'load' });
    await page.waitForFunction(() => customElements.get('h5-field-text'));
    await page.evaluate(() => Promise.all([...document.querySelectorAll('*')].map((e) => (e as Element & { updateComplete?: Promise<unknown> }).updateComplete)));
    await screenReader.navigateToWebContent();
    await page.locator('#start').focus();
    await pause(1000);
    await screenReader.clearSpokenPhraseLog();

    for (const step of item.steps) {
      if ('press' in step) await screenReader.press(step.press);
      else if ('type' in step) await screenReader.type(step.type);
      else for (let i = 0; i < step.next; i++) await screenReader.next();
      await pause(500);
    }
    // VoiceOver reads a description after a pause; NVDA a live region after the key.
    await pause(2000);
    const phrases = (await screenReader.spokenPhraseLog()).filter((p) => p.trim());

    const results = item.expect.map((e) => ({ e, ok: meets(phrases, e) }));
    await mkdir(dirname(REPORT), { recursive: true });
    await appendFile(REPORT, `### ${info.project.name}, ${design}: ${item.id}. ${item.title}${info.retry ? ` (try ${info.retry + 1})` : ''}\n\n`
      + `Steps: ${item.steps.map((s) => ('press' in s ? s.press : 'type' in s ? `type "${s.type}"` : `next ×${s.next}`)).join(', ')}\n\n`
      + `${phrases.map((p) => `> ${p.replaceAll('\n', ' ')}`).join('\n>\n')}\n\n`
      + `${results.map(({ e, ok }) => `- ${ok ? '✅' : '❌'} ${e.why}`).join('\n')}\n\n`);
    await info.attach('spoken phrases', { body: JSON.stringify(phrases, null, 2), contentType: 'application/json' });

    for (const { e, ok } of results) expect.soft(ok, `${e.why}\nSaid:\n${phrases.join('\n')}`).toBe(true);
  });
}
