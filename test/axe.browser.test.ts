/**
 * Automatic check of accessibility with axe-core (ACC-wcag-in-the-framework): every component on
 * one page, in every design and browser, against the rules of WCAG 2.2 A and AA and the best
 * practices of axe. Also with each popup open, whose content is otherwise not on the page. axe
 * finds a part of the problems only: what a screen reader says is checked by
 * test/aria.browser.test.ts and by hand (issue #30).
 */
import { expect, test } from 'bun:test';
import type { Page } from 'playwright-core';
import axe from 'axe-core';
import { LOOKS, browsers, open } from './browser/page';
import { EVERY_COMPONENT } from './browser/fixture';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

/**
 * What axe reports wrongly, with the reason. Each is limited to its rule and its place, so that the
 * rule still checks everything else.
 */
const NOT_PROBLEMS: { rule: string; at: RegExp; why: string }[] = [
  {
    rule: 'label-title-only', at: /aria-label=\\"Search\\"/,
    why: 'A field named by aria-label alone names its input by ARIA element reflection (ACC-names-from-page), which axe does not read. '
      + 'The browser reports the name, test/aria.browser.test.ts checks it in every design.',
  },
  {
    rule: 'label-content-name-mismatch', at: /#tree.*#node-\d+/,
    why: 'A node of a tree contains the group of its children, as the tree pattern of WAI-ARIA has it. Its name is its own label; '
      + 'axe compares it with the text of the children too.',
  },
  {
    rule: 'label-content-name-mismatch', at: /\["h5-menu","#item-1"\]/,
    why: 'The menu item with an end text and a shortcut is named by its label alone (CMP-menu-end-text, CMP-menu-shortcuts): its end text is its description, its shortcut '
      + 'its aria-keyshortcuts. axe compares the name with all the text of the item. test/menu-items.browser.test.ts checks both.',
  },
  {
    rule: 'color-contrast', at: /part=\\"covered\\"/,
    why: 'The numbers under the hand of the clock are a second layer, shown inside the hand only by a clip-path, which axe does not see: '
      + 'it measures them against the dial. test/theme.test.ts checks their color on the hand in every design and theme.',
  },
];

/** The violations on the page: rule, impact and where, by the path through the shadow roots. */
async function violations(page: Page) {
  await page.addScriptTag({ content: axe.source });
  const result = await page.evaluate((tags) => (window as unknown as { axe: typeof axe }).axe.run(document, { runOnly: { type: 'tag', values: tags } }), TAGS);
  return result.violations.flatMap((v) => v.nodes.map((n) => ({ rule: v.id, place: JSON.stringify(n.target), text: `${v.id} (${v.impact}): ${JSON.stringify(n.target)} ${n.failureSummary?.split('\n')[1]?.trim() ?? ''}` })))
    .filter(({ rule, place }) => !NOT_PROBLEMS.some((n) => n.rule === rule && n.at.test(place)))
    .map(({ text }) => text);
}

/**
 * Waits until the components have rendered what the script gave them, and a popup has opened: after
 * its transitions, in every shadow root (not the endless ones, as of a circular progress).
 */
const settle = (page: Page) => page.evaluate(async () => {
  await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 50)));
  const roots: (Document | ShadowRoot)[] = [document];
  for (let i = 0; i < roots.length; i++) for (const e of roots[i]!.querySelectorAll('*')) if (e.shadowRoot) roots.push(e.shadowRoot);
  const finite = roots.flatMap((root) => root.getAnimations()).filter((a) => a.effect?.getComputedTiming().endTime !== Infinity);
  await Promise.all(finite.map((a) => a.finished.catch(() => undefined)));
});

/** Each popup, opened as a user opens it. */
const POPUPS: [name: string, act: (page: Page) => Promise<unknown>][] = [
  ['dialog', (page) => page.evaluate(() => (document.querySelector('#dialog') as HTMLElement & { show(): void }).show())],
  ['snackbar', (page) => page.evaluate(() => (document.querySelector('#snackbar') as HTMLElement & { show(text: string): void }).show('Saved'))],
  ['menu', (page) => page.locator('h5-menu h5-button').click()],
  ['select', (page) => page.locator('h5-select [part="field"]').click()],
  ['option field', (page) => page.locator('h5-field-option input').click()],
  ['date picker', (page) => page.locator('h5-field-date button[aria-haspopup="dialog"]').click()],
  ['date range picker', (page) => page.locator('h5-field-date-range button[aria-haspopup="dialog"]').click()],
  ['time picker', (page) => page.locator('h5-field-time button[aria-haspopup="dialog"]').click()],
  ['color picker', (page) => page.locator('h5-field-color[label="Color"] button[aria-haspopup="dialog"]').click()],
];

/**
 * Light and dark in Chromium; the other browsers in light, as the colors do not depend on the
 * browser.
 */
const modes = (engine: string) => (engine === 'chromium' ? ['light', 'dark'] as const : ['light'] as const);

for (const engine of ['chromium', 'firefox', 'webkit'] as const) {
  // Verifies: ACC-checked-by-machines, Q-1
  test.skipIf(!browsers[engine])(`${engine}: axe finds no violation on a page with every component, in every design and headless`, async () => {
    for (const design of LOOKS) for (const mode of modes(engine)) {
      const page = await open(design, EVERY_COMPONENT, engine);
      await page.emulateMedia({ colorScheme: mode });
      await settle(page);
      expect({ design, mode, violations: await violations(page) }).toEqual({ design, mode, violations: [] });
      await page.close();
    }
  }, 120_000);

  test.skipIf(!browsers[engine])(`${engine}: axe finds no violation with a popup open, in every design and headless`, async () => {
    for (const design of LOOKS) for (const mode of modes(engine)) for (const [popup, act] of POPUPS) {
      const page = await open(design, EVERY_COMPONENT, engine);
      await page.emulateMedia({ colorScheme: mode });
      await settle(page);
      await act(page);
      await settle(page);
      expect({ design, mode, popup, violations: await violations(page) }).toEqual({ design, mode, popup, violations: [] });
      await page.close();
    }
  }, 300_000);
}
