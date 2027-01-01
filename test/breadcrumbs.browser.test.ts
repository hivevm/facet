/**
 * Breadcrumbs in a real browser (CMP-breadcrumbs-and-entry-list): the navigation and its list, the
 * current part, links and actions with the keyboard, and the folding of a path that does not fit
 * its row, in every design and browser, also anew under a design installed after they rendered.
 */
import { expect, test } from 'bun:test';
import type { Page } from 'playwright-core';
import { LOOKS, browser, engines, open } from './browser/page';

const PATH = ['/', 'home', 'dev', 'brood', 'src', 'components', 'navigation'];
const options = (parts: string[]) => parts.map((p) => `<option value="${p}">${p}</option>`).join('');
const settle = (page: Page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve)))));

/** The parts that are shown, by their text, and the folded ones in the menu. */
const shown = (page: Page, selector = 'h5-breadcrumbs') => page.evaluate((selector) => {
  const root = document.querySelector(selector)!.shadowRoot!;
  return {
    parts: [...root.querySelectorAll('[part~="part"]')].map((p) => p.textContent!.trim()),
    folded: [...root.querySelectorAll('h5-menu option')].map((o) => o.textContent!.trim()),
  };
}, selector);

/** The actions reported so far, as value and index. */
const record = (page: Page) => page.evaluate(() => {
  const w = window as unknown as { actions: string[] };
  w.actions = [];
  document.addEventListener('action', (e) => w.actions.push(`${(e as CustomEvent).detail.value}@${(e as CustomEvent).detail.index}`));
});
const actions = (page: Page) => page.evaluate(() => (window as unknown as { actions: string[] }).actions);

// Verifies: CMP-breadcrumbs-and-entry-list
test.skipIf(!browser)('a navigation with a name and a list of its parts, the last one the current page, the separators hidden, in every design and headless', async () => {
  for (const design of LOOKS) {
    const page = await open(design, `<h5-breadcrumbs id="a" label="Folder">${options(['/', 'home', 'src'])}</h5-breadcrumbs>
      <span id="name">Site</span><h5-breadcrumbs id="b" aria-labelledby="name"><a href="#home">Home</a><a href="#docs">Docs</a></h5-breadcrumbs>
      <h5-breadcrumbs id="c">${options(['a', 'b'])}</h5-breadcrumbs>`);
    const tree = await page.locator('body').ariaSnapshot();
    expect({ design, tree }).toEqual({ design, tree: [
      '- navigation "Folder":', '  - list:', '    - listitem:', '      - button "/"', '    - listitem:', '      - button "home"', '    - listitem: src',
      '- text: Site', '- navigation "Site":', '  - list:', '    - listitem:', '      - link "Home":', '        - /url: "#home"', '    - listitem: Docs',
      '- navigation "Breadcrumbs":', '  - list:', '    - listitem:', '      - button "a"', '    - listitem: b',
    ].join('\n') });
    expect({ design, current: await page.evaluate(() => [...document.querySelectorAll('h5-breadcrumbs')].map((e) => {
      const root = e.shadowRoot!, current = root.querySelectorAll('[aria-current="page"]');
      return `${current.length}:${current[0]?.textContent}:${[...root.querySelectorAll('[part~="separator"]')].every((s) => s.getAttribute('aria-hidden') === 'true')}`;
    })) }).toEqual({ design, current: ['1:src:true', '1:Docs:true', '1:b:true'] });
    await page.close();
  }
}, 60_000);

test.skipIf(!browser)('a part fires action by a click, Enter and Space; a link is followed unless the action is cancelled, in every design and headless', async () => {
  for (const design of LOOKS) {
    const page = await open(design, `<h5-breadcrumbs id="a">${options(['/', 'home', 'src'])}</h5-breadcrumbs>
      <h5-breadcrumbs id="b"><a href="#one">One</a><a href="#two">Two</a><a href="#three">Three</a></h5-breadcrumbs>`);
    await record(page);
    const part = (host: string, text: string) => page.locator(host).locator('[part~="part"]', { hasText: text });
    await part('#a', 'home').click();
    await part('#a', '/').focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await part('#a', 'src').click();
    expect({ design, actions: await actions(page) }).toEqual({ design, actions: ['home@1', '/@0', 'home@1'] });

    await page.evaluate(() => document.querySelector('#b')!.addEventListener('action', (e) => { if ((e as CustomEvent).detail.index === 0) e.preventDefault(); }));
    await part('#b', 'One').click();
    expect({ design, hash: await page.evaluate(() => location.hash) }).toEqual({ design, hash: '' });
    await part('#b', 'Two').focus();
    await page.keyboard.press('Enter');
    await settle(page);
    expect({ design, hash: await page.evaluate(() => location.hash), actions: await actions(page) })
      .toEqual({ design, hash: '#two', actions: ['home@1', '/@0', 'home@1', '#one@0', '#two@1'] });
    await page.close();
  }
}, 60_000);

test.skipIf(!browser)('a path that does not fit folds the parts after the first into a menu, and unfolds when it fits again, in every design, headless and browser', async () => {
  for (const engine of engines) {
    for (const design of LOOKS) {
      const page = await open(design, `<h5-breadcrumbs label="Folder" style="width: 1000px">${options(PATH)}</h5-breadcrumbs>`, engine);
      const at = { design, engine };
      expect({ ...at, ...await shown(page) }).toEqual({ ...at, parts: PATH, folded: [] });

      await page.evaluate(() => { document.querySelector<HTMLElement>('h5-breadcrumbs')!.style.width = '300px'; });
      await settle(page);
      const narrow = await shown(page);
      // The first and the last part stay, those folded are the ones after the first, in order, and
      // the rest is the end of the path.
      expect({ ...at, first: narrow.parts[0], last: narrow.parts.at(-1), folded: narrow.folded, together: [narrow.parts[0], ...narrow.folded, ...narrow.parts.slice(1)] })
        .toEqual({ ...at, first: '/', last: 'navigation', folded: PATH.slice(1, 1 + narrow.folded.length), together: PATH });
      expect({ ...at, some: narrow.folded.length > 0 }).toEqual({ ...at, some: true });
      // Everything that is shown fits the row.
      expect({ ...at, fits: await page.evaluate(() => {
        const list = document.querySelector('h5-breadcrumbs')!.shadowRoot!.querySelector<HTMLElement>('[part="list"]')!;
        return list.scrollWidth <= list.clientWidth + 1;
      }) }).toEqual({ ...at, fits: true });

      await page.evaluate(() => { document.querySelector<HTMLElement>('h5-breadcrumbs')!.style.width = '1000px'; });
      await settle(page);
      expect({ ...at, ...await shown(page) }).toEqual({ ...at, parts: PATH, folded: [] });
      await page.close();
    }
  }
}, 120_000);

test.skipIf(!browser)('a folded part is chosen in the menu with the keyboard and fires action; parts added later fold too, in every design and headless', async () => {
  for (const design of LOOKS) {
    const page = await open(design, `<h5-breadcrumbs label="Folder" style="width: 300px">${options(PATH.slice(0, 3))}</h5-breadcrumbs>`);
    await record(page);
    expect({ design, ...await shown(page) }).toEqual({ design, parts: PATH.slice(0, 3), folded: [] });
    await page.evaluate((more) => document.querySelector('h5-breadcrumbs')!.insertAdjacentHTML('beforeend', more), options(PATH.slice(3)));
    await settle(page);
    const { folded } = await shown(page);
    expect({ design, some: folded.length > 0 }).toEqual({ design, some: true });

    const more = page.locator('h5-breadcrumbs h5-icon-button');
    expect({ design, name: await more.evaluate((b) => b.getAttribute('aria-label')) }).toEqual({ design, name: 'Show more of the path' });
    await page.locator('h5-breadcrumbs [part~="part"]', { hasText: '/' }).focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await settle(page);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await settle(page);
    // The menu reports to the breadcrumbs only: one action, with the index of the part in the path.
    expect({ design, actions: await actions(page) }).toEqual({ design, actions: [`${folded[1]}@2`] });
    await page.close();
  }
}, 60_000);

test.skipIf(!browser)('a folded path fits its row with its current part whole, the button with the folded parts measured as drawn (#51), in every design, headless and browser', async () => {
  const path = ['/', 'src', 'alpha', 'crates', 'brood-api'];
  for (const engine of engines) {
    for (const design of LOOKS) {
      const page = await open(design, `<div style="width: 200px"><h5-breadcrumbs label="Folder">${options(path)}</h5-breadcrumbs></div>`, engine);
      await settle(page);
      const at = { design, engine };
      const { parts, folded } = await shown(page);
      expect({ ...at, together: [parts[0], ...folded, ...parts.slice(1)] }).toEqual({ ...at, together: path });
      expect({ ...at, ...await page.evaluate(() => {
        const root = document.querySelector('h5-breadcrumbs')!.shadowRoot!;
        const list = root.querySelector<HTMLElement>('[part="list"]')!, current = root.querySelector<HTMLElement>('[part~="current"]')!;
        return { list: list.scrollWidth <= list.clientWidth, current: current.scrollWidth <= current.clientWidth };
      }) }).toEqual({ ...at, list: true, current: true });
      await page.close();
    }
  }
}, 120_000);

// Verifies: ARCH-design-entry-shape
test.skipIf(!browser)('breadcrumbs rendered before a design is installed fold anew to the widths of that design, in every browser', async () => {
  for (const engine of engines) {
    const page = await open('headless', `<h5-breadcrumbs label="Folder" style="width: 600px">${options(PATH)}</h5-breadcrumbs>`, engine);
    await settle(page);
    expect({ engine, ...await shown(page) }).toEqual({ engine, parts: PATH, folded: [] });
    // A design whose parts are wider: the path no longer fits the row of the same width.
    await page.evaluate(async () => {
      type Styled = typeof HTMLElement & { styles: unknown[] };
      const { install, H5Breadcrumbs } = await import('/headless/facet.js' as string) as { install: (design: object) => void; H5Breadcrumbs: Styled };
      const wide = new CSSStyleSheet();
      wide.replaceSync('[part~="part"] { padding-inline: 40px; }');
      install({ breadcrumbs: { styles: [...H5Breadcrumbs.styles, wide] } });
    });
    await settle(page);
    const { parts, folded } = await shown(page);
    // The design's adoption measured them again: parts folded, the path in order.
    expect({ engine, some: folded.length > 0, together: [parts[0], ...folded, ...parts.slice(1)] }).toEqual({ engine, some: true, together: PATH });
    // Everything that is shown fits the row.
    expect({ engine, fits: await page.evaluate(() => {
      const list = document.querySelector('h5-breadcrumbs')!.shadowRoot!.querySelector<HTMLElement>('[part="list"]')!;
      return list.scrollWidth <= list.clientWidth + 1;
    }) }).toEqual({ engine, fits: true });
    await page.close();
  }
}, 120_000);
