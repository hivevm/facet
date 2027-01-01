/**
 * The items of issue #30 with the virtual screen reader of Guidepup, in Chromium, in every design
 * and headless (ACC-virtual-screen-reader). It reads the DOM as a screen reader would and says what
 * it finds, so it runs with the other browser tests in every pull request. It is not NVDA or
 * VoiceOver: where it does not say what they say, items.ts lists it under "virtual", with the
 * reason, and this test fails once it says it after all, so that the exception goes.
 */
import { expect, test } from 'bun:test';
import type { Page } from 'playwright-core';
import { browser, LOOKS, open } from './browser/page';
import { ITEMS, meets } from './screen-reader/items';

const built = await Bun.build({ entrypoints: [`${import.meta.dir}/browser/virtual-screen-reader.ts`], target: 'browser', format: 'iife' });
if (!built.success) throw new AggregateError(built.logs, 'test/browser/virtual-screen-reader.ts');
const bundle = await built.outputs[0]!.text();

type Virtual = typeof import('@guidepup/virtual-screen-reader').virtual;
const virtual = () => (window as unknown as { virtual: Virtual }).virtual;
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/**
 * Waits until the virtual screen reader has said nothing new for 200 ms, at most two seconds: it
 * says what it found after a tick of the page, a live region after its own.
 */
async function quiet(page: Page) {
  let count = -1;
  for (let waited = 0; waited < 2000; waited += 200) {
    const now = (await page.evaluate(`(${virtual})().spokenPhraseLog()`) as string[]).length;
    if (now === count) return;
    count = now;
    await pause(200);
  }
}

for (const item of ITEMS) {
  // Verifies: ACC-virtual-screen-reader
  test.skipIf(!browser)(`${item.id}. ${item.title}, in every design and headless`, async () => {
    for (const look of LOOKS) {
      const page = await open(look, `<main><button id="start">Start</button>${item.body}</main>`);
      await page.addScriptTag({ content: bundle });
      await page.evaluate(`(${virtual})().start({ container: document.body })`);
      await page.locator('#start').focus();
      await quiet(page);
      expect(await page.evaluate(`(${virtual})().lastSpokenPhrase()`), 'the virtual screen reader is on the button "Start"').toMatch(/\bStart\b/);
      await page.evaluate(`(${virtual})().clearSpokenPhraseLog()`);
      for (const step of item.steps) {
        if ('press' in step) await page.keyboard.press(step.press);
        else if ('type' in step) await page.keyboard.type(step.type);
        else for (let i = 0; i < step.next; i++) await page.evaluate(`(${virtual})().next()`);
        await quiet(page);
      }
      const phrases = (await page.evaluate(`(${virtual})().spokenPhraseLog()`) as string[]).filter((p) => p.trim());
      await page.evaluate(`(${virtual})().stop()`);
      await page.close();
      const results = item.expect.map((e) => ({ why: e.why, met: meets(phrases, e), except: !!e.except?.virtual }));
      expect({ look, results, phrases }).toEqual({ look, results: results.map((r) => ({ ...r, met: !r.except })), phrases });
    }
  }, 120_000);
}
