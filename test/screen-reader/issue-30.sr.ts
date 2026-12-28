/**
 * The screen reader check of issue #30, with the screen reader of the machine: VoiceOver on macOS,
 * NVDA on Windows (ACC-checked-by-machines). Each item of items.ts, in each design: the screen
 * reader starts on the button "Start", the steps are done with its keys, and what it said has to
 * match the expectations of the item. What it said is written to
 * test-results/screen-reader-phrases.md, which the workflow shows as its summary: the wording is
 * for a person to read, the patterns check only what matters. FACET_DESIGNS=compact,carbon limits
 * the designs.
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
/** Waits until the screen reader has said nothing new for a second, at most ten seconds. */
async function quiet(screenReader: { spokenPhraseLog(): Promise<string[]> }) {
  let count = -1;
  for (let waited = 0; waited < 10_000; waited += 1000) {
    const now = (await screenReader.spokenPhraseLog()).length;
    if (now === count) return;
    count = now;
    await pause(1000);
  }
}

/**
 * Whether the phrases meet an expectation: one phrase matches, or, for an order across phrases, all
 * of them in a row.
 */
function meets(phrases: string[], e: Item['expect'][number]) {
  const all = phrases.join('\n');
  return 'said' in e ? phrases.some((p) => e.said.test(p)) || e.said.test(all) : !phrases.some((p) => e.notSaid.test(p));
}

for (const design of designs) for (const item of ITEMS) {
  // Verifies: ACC-checked-by-machines
  test(`${design}: ${item.id}. ${item.title}`, async ({ page, screenReader }, info) => {
    await page.goto(`/${design}/${item.id}.html`, { waitUntil: 'load' });
    await page.waitForFunction(() => customElements.get('h5-field-text'));
    await page.evaluate(() => Promise.all([...document.querySelectorAll('*')].map((e) => (e as Element & { updateComplete?: Promise<unknown> }).updateComplete)));
    await screenReader.navigateToWebContent();
    // To the button "Start" with the screen reader's own Tab: a focus set by the page does not move
    // NVDA in browse mode.
    for (let i = 0; i < 5 && !/\bStart\b/.test(await screenReader.lastSpokenPhrase()); i++) {
      await screenReader.press('Tab');
      await quiet(screenReader);
    }
    expect(await screenReader.lastSpokenPhrase(), 'the screen reader is on the button "Start"').toMatch(/\bStart\b/);
    await screenReader.clearSpokenPhraseLog();
    await screenReader.clearItemTextLog();

    for (const step of item.steps) {
      if ('press' in step) await screenReader.press(step.press);
      else if ('type' in step) await screenReader.type(step.type);
      else for (let i = 0; i < step.next; i++) await screenReader.next();
      // The next key only once the screen reader has said all: NVDA takes the keys of a field for
      // its own while it is in browse mode.
      await quiet(screenReader);
    }
    // VoiceOver reads a description after a pause; NVDA a live region after the key.
    await pause(1500);
    await quiet(screenReader);
    const phrases = (await screenReader.spokenPhraseLog()).filter((p) => p.trim());
    // What the screen reader took as the item under its cursor, when it tells: VoiceOver does, it
    // shows what it could not name.
    const items = (await screenReader.itemTextLog().catch(() => [])).filter((t) => t.trim());

    const results = item.expect.map((e) => ({ e, ok: meets(phrases, e), except: e.except?.[info.project.name] }));
    await mkdir(dirname(REPORT), { recursive: true });
    await appendFile(REPORT, `### ${info.project.name}, ${design}: ${item.id}. ${item.title}${info.retry ? ` (try ${info.retry + 1})` : ''}\n\n`
      + `Steps: ${item.steps.map((s) => ('press' in s ? s.press : 'type' in s ? `type "${s.type}"` : `next ×${s.next}`)).join(', ')}\n\n`
      + `${phrases.map((p) => `> ${p.replaceAll('\n', ' ')}`).join('\n>\n')}\n\n`
      + (items.length ? `Items: ${items.map((t) => `“${t.replaceAll('\n', ' ')}”`).join(', ')}\n\n` : '')
      + `${results.map(({ e, ok, except }) => `- ${ok ? '✅' : except ? '⚠️' : '❌'} ${e.why}${!ok && except ? `: not said. ${except}` : ''}`).join('\n')}\n\n`);
    await info.attach('spoken phrases', { body: JSON.stringify(phrases, null, 2), contentType: 'application/json' });

    for (const { e, ok } of results.filter((r) => !r.except)) expect.soft(ok, `${e.why}\nSaid:\n${phrases.join('\n')}`).toBe(true);
  });
}
