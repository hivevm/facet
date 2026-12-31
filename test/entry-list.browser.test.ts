/**
 * The entry list in a real browser (CMP-navigation-category): its roles and names, the current
 * entry, the keyboard between entries and their actions, and the focus when the page draws the list
 * again, in every design and browser.
 */
import { expect, test } from 'bun:test';
import type { Page } from 'playwright-core';
import { LOOKS, browser, engines, open } from './browser/page';

const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>';
const entry = (value: string, attributes = '', more = '') => `<h5-entry value="${value}" ${attributes}>${value}${more}</h5-entry>`;
/**
 * The accessibility tree of Chromium, as screen readers get it: role, name and description of every
 * node that is not text or a generic container. Playwright's own snapshot does not see the roles of
 * ElementInternals.
 */
async function tree(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { ignored: boolean; role?: { value: string }; name?: { value: string }; description?: { value: string } }[] };
  await cdp.detach();
  return nodes.filter((n) => !n.ignored && !['StaticText', 'InlineTextBox', 'generic', 'none', 'RootWebArea', 'image'].includes(n.role?.value ?? 'none'))
    .map((n) => [n.role!.value, n.name?.value, n.description?.value].filter(Boolean).join(': '));
}
const settle = (page: Page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve))));

/** The value of the entry with the focus and the part in it, or what else has it. */
const focused = (page: Page) => page.evaluate(() => {
  const active = document.activeElement;
  if (active?.matches('h5-entry-group')) return `group ${active.getAttribute('label')}:${active.shadowRoot!.activeElement?.getAttribute('part')}`;
  if (!active?.matches('h5-entry')) return active?.getAttribute('aria-label') ?? active?.localName ?? '';
  return `${active.getAttribute('value')}:${active.shadowRoot!.activeElement?.getAttribute('part')}`;
});

// Verifies: CMP-navigation-category
test.skipIf(!browser)('a list of entries, links or buttons named by title and tag, described by the other lines, the current one marked, in every design and headless', async () => {
  for (const design of LOOKS) {
    const page = await open(design, `<h5-entry-list label="Workspaces">
      ${entry('brood', 'current', `<h5-tag slot="tag" tone="success">Running</h5-tag><span slot="supporting">~/dev/brood</span><span slot="figures">CPU 3 %</span>
        <h5-icon-button slot="actions" aria-label="Stop brood">${ICON}</h5-icon-button>`)}
      ${entry('facet', 'href="#facet"', '<span slot="supporting">~/dev/facet</span>')}
    </h5-entry-list>
    <h5-entry-list aria-label="Places"><h5-entry-group label="Documents">${entry('readme', 'href="#readme" current')}</h5-entry-group></h5-entry-list>`);
    // Sorted: Chromium does not give the nodes in the order of the page.
    expect({ design, tree: (await tree(page)).sort() }).toEqual({ design, tree: [
      'list: Workspaces', 'listitem', 'button: brood Running: ~/dev/brood CPU 3 %', 'button: Stop brood', 'listitem', 'link: facet: ~/dev/facet',
      'list: Places', 'listitem', 'list: Documents', 'listitem', 'link: readme',
    ].sort() });
    const parts = await page.evaluate(() => [...document.querySelectorAll('h5-entry')].map((e) => {
      const main = e.shadowRoot!.querySelector('[part="main"]')!, ids = (main.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
      return `${e.getAttribute('value')}:${main.getAttribute('aria-current')}:${ids.map((id) => e.shadowRoot!.getElementById(id)!.textContent!.trim() || id).join('|')}`;
    }));
    expect({ design, parts }).toEqual({ design, parts: ['brood:true:supporting|figures', 'facet:null:supporting', 'readme:page:'] });
    await page.close();
  }
}, 60_000);

// Verifies: G-3
test.skipIf(!browser)('the arrow keys, Home and End move between the entries, also across groups; Tab reaches the actions, in every design, headless and browser', async () => {
  for (const engine of engines) {
    for (const design of LOOKS) {
      const page = await open(design, `<h5-entry-list label="Workspaces"><h5-entry-group label="One">
        ${entry('a', '', `<h5-icon-button slot="actions" aria-label="Stop a">${ICON}</h5-icon-button>`)}${entry('b')}</h5-entry-group>
        <h5-entry-group label="Two">${entry('c')}${entry('d')}</h5-entry-group></h5-entry-list>`, engine);
      const at = { design, engine }, steps: string[] = [];
      await page.locator('h5-entry[value="a"]').focus();
      for (const key of ['ArrowDown', 'ArrowDown', 'ArrowUp', 'End', 'ArrowDown', 'Home', 'ArrowUp', 'Tab', 'ArrowDown', 'Shift+Tab']) {
        await page.keyboard.press(key);
        steps.push(await focused(page));
      }
      // ArrowDown on the action stays with it: the arrow keys belong to the entries only.
      expect({ ...at, steps }).toEqual({ ...at, steps: ['b:main', 'c:main', 'b:main', 'd:main', 'd:main', 'a:main', 'a:main', 'Stop a', 'Stop a', 'a:main'] });
      expect({ ...at, ring: await page.evaluate(() => getComputedStyle(document.activeElement!.shadowRoot!.querySelector('[part~="entry"]')!).outlineStyle) })
        .toEqual({ ...at, ring: 'solid' });
      await page.close();
    }
  }
}, 120_000);

test.skipIf(!browser)('an entry fires action by a click, Enter and Space; a link is followed unless the action is cancelled', async () => {
  for (const design of LOOKS) {
    const page = await open(design, `<h5-entry-list label="Workspaces">${entry('a', '', `<span slot="supporting">Second line</span><h5-icon-button slot="actions" aria-label="Stop">${ICON}</h5-icon-button>`)}${entry('b', 'href="#b"')}${entry('c', 'href="#c"')}</h5-entry-list>`);
    await page.evaluate(() => {
      const w = window as unknown as { actions: string[] };
      w.actions = [];
      document.addEventListener('action', (e) => {
        w.actions.push((e as CustomEvent).detail.value);
        if ((e as CustomEvent).detail.value === 'c') e.preventDefault();
      });
    });
    // The second line opens the entry too, the action does not. The layer of the entry is over it,
    // as meant: Playwright would wait for the line itself to take the click.
    await page.locator('h5-entry[value="a"] [slot="supporting"]').click({ force: true });
    await page.locator('h5-icon-button[aria-label="Stop"]').click();
    // The focus is on the action, inside the entry: focusing the entry would leave it there.
    await page.locator('h5-entry[value="a"] [part="main"]').focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await page.locator('h5-entry[value="c"]').click();
    expect({ design, hash: await page.evaluate(() => location.hash) }).toEqual({ design, hash: '' });
    await page.locator('h5-entry[value="b"]').focus();
    await page.keyboard.press('Enter');
    await settle(page);
    expect({ design, hash: await page.evaluate(() => location.hash), actions: await page.evaluate(() => (window as unknown as { actions: string[] }).actions) })
      .toEqual({ design, hash: '#b', actions: ['a', 'a', 'a', 'c', 'b'] });
    await page.close();
  }
}, 60_000);

test.skipIf(!browser)('when the page draws the list again, the focus goes to the entry with the same value, or to the one in its place, in every browser', async () => {
  for (const engine of engines) {
    const page = await open('compact', `<h5-entry-list label="Workspaces">${['a', 'b', 'c'].map((v) => entry(v)).join('')}</h5-entry-list>`, engine);
    const draw = (values: string[]) => page.evaluate((html) => { document.querySelector('h5-entry-list')!.innerHTML = html; }, values.map((v) => entry(v)).join(''));
    await page.locator('h5-entry[value="b"]').focus();
    await draw(['a', 'b', 'c']);
    await settle(page);
    const same = await focused(page);
    await draw(['a', 'c']);
    await settle(page);
    const next = await focused(page);
    // The focus elsewhere: drawing the list does not take it back.
    await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<button id="other">Other</button>'));
    await page.locator('#other').focus();
    await draw(['a', 'c']);
    await settle(page);
    expect({ engine, same, next, other: await page.evaluate(() => document.activeElement!.id) }).toEqual({ engine, same: 'b:main', next: 'c:main', other: 'other' });
    await page.close();
  }
}, 60_000);

test.skipIf(!browser)('empty slots take no room, and the tag, the second line, the figures and the actions are shown where given, in every design and headless', async () => {
  for (const design of LOOKS) {
    const page = await open(design, `<h5-entry-list label="Workspaces" style="width: 360px">${entry('plain')}
      ${entry('full', '', `<h5-tag slot="tag">Tag</h5-tag><span slot="supporting">Second</span><span slot="figures">1 %</span><h5-icon-button slot="actions" aria-label="Act">${ICON}</h5-icon-button>`)}</h5-entry-list>`);
    const shown = await page.evaluate(() => [...document.querySelectorAll('h5-entry')].map((e) =>
      ['tag', 'supporting', 'figures', 'actions'].filter((p) => e.shadowRoot!.querySelector<HTMLElement>(`[part="${p}"]`)!.getBoundingClientRect().height > 0).join(',')));
    const heights = await page.evaluate(() => [...document.querySelectorAll('h5-entry')].map((e) => e.getBoundingClientRect().height));
    expect({ design, shown, taller: heights[1]! > heights[0]! }).toEqual({ design, shown: ['', 'tag,supporting,figures,actions'], taller: true });
    await page.close();
  }
}, 60_000);

/**
 * The heading of each group: whether it is a button, unfolded, marked current; and the entries that
 * are shown, by value.
 */
const groups = (page: Page) => page.evaluate(() => [...document.querySelectorAll('h5-entry-group')].map((g) => {
  const heading = g.shadowRoot!.querySelector('[part~="heading"]')!;
  const shown = [...g.querySelectorAll('h5-entry')].filter((e) => e.checkVisibility()).map((e) => e.getAttribute('value'));
  return `${g.getAttribute('label')}:${heading.localName}:${heading.getAttribute('aria-expanded')}:${heading.getAttribute('aria-current')}:${heading.getAttribute('part')}:${shown.join(',')}`;
}));

test.skipIf(!browser)('a group folds by its heading, a button, with a click, Enter and Space, reports toggle, and is marked when it hides the current entry (#52), in every design, headless and browser', async () => {
  for (const engine of engines) {
    for (const design of LOOKS) {
      const page = await open(design, `<h5-entry-list label="Containers">
        <h5-entry-group label="brood" foldable open><span slot="count">1/2 running</span>${entry('db')}${entry('web', 'current')}</h5-entry-group>
        <h5-entry-group label="notes" foldable><span slot="count">2</span>${entry('api')}</h5-entry-group>
        <h5-entry-group label="Other"><span slot="count">1</span>${entry('cache')}</h5-entry-group></h5-entry-list>`, engine);
      const at = { design, engine };
      await page.evaluate(() => {
        const w = window as unknown as { toggles: string[] };
        w.toggles = [];
        document.addEventListener('toggle', (e) => { if ((e.target as Element).localName === 'h5-entry-group') w.toggles.push(`${(e.target as HTMLElement).getAttribute('label')}:${(e.target as unknown as { open: boolean }).open}`); });
      });
      expect({ ...at, groups: await groups(page) }).toEqual({ ...at, groups: [
        'brood:button:true:null:heading:db,web', 'notes:button:false:null:heading:', 'Other:div:null:null:heading:cache',
      ] });
      // The heading is named by the label and the count, the list of the group by its label only; a
      // folded list is not read.
      if (engine === 'chromium') {
        const named = (await tree(page)).filter((n) => /^(button|list): /.test(n)).sort();
        expect({ ...at, named }).toEqual({ ...at, named: ['button: brood 1/2 running', 'button: cache', 'button: db', 'button: notes 2', 'button: web', 'list: Containers', 'list: Other', 'list: brood'] });
      }

      const heading = (label: string) => page.locator(`h5-entry-group[label="${label}"]`).locator('[part~="heading"]');
      await heading('brood').click();
      expect({ ...at, groups: (await groups(page))[0] }).toEqual({ ...at, groups: 'brood:button:false:true:heading current:' });
      await page.keyboard.press('Enter');
      await settle(page);
      expect({ ...at, groups: (await groups(page))[0] }).toEqual({ ...at, groups: 'brood:button:true:null:heading:db,web' });
      await heading('notes').focus();
      await page.keyboard.press('Space');
      await settle(page);
      expect({ ...at, groups: (await groups(page))[1], toggles: await page.evaluate(() => (window as unknown as { toggles: string[] }).toggles) })
        .toEqual({ ...at, groups: 'notes:button:true:null:heading:api', toggles: ['brood:false', 'brood:true', 'notes:true'] });
      await page.close();
    }
  }
}, 120_000);

test.skipIf(!browser)('the arrow keys go across groups, to the heading of a group that folds and past its folded entries; folded with the focus inside, the focus goes to the heading (#52), in every design and headless', async () => {
  for (const design of LOOKS) {
    const page = await open(design, `<h5-entry-list label="Containers">
      <h5-entry-group label="brood" foldable open>${entry('db')}${entry('web')}</h5-entry-group>
      <h5-entry-group label="notes" foldable>${entry('api')}</h5-entry-group>
      <h5-entry-group label="Other">${entry('cache')}</h5-entry-group></h5-entry-list>`);
    await page.locator('h5-entry[value="db"]').locator('[part="main"]').focus();
    const path = [await focused(page)];
    for (const key of ['ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Home', 'End']) {
      await page.keyboard.press(key);
      path.push(await focused(page));
    }
    expect({ design, path }).toEqual({ design, path: [
      'db:main', 'group brood:heading', 'db:main', 'web:main', 'group notes:heading', 'cache:main', 'group brood:heading', 'cache:main',
    ] });
    await page.locator('h5-entry[value="web"]').locator('[part="main"]').focus();
    await page.evaluate(() => { (document.querySelector('h5-entry-group') as unknown as { open: boolean }).open = false; });
    await settle(page);
    expect({ design, focus: await focused(page) }).toEqual({ design, focus: 'group brood:heading' });
    await page.close();
  }
}, 60_000);

test.skipIf(!browser)('an entry with a level is set in by a step per level and read with its level; current takes a token as location (#53), in every design and headless', async () => {
  for (const design of LOOKS) {
    const page = await open(design, `<h5-entry-list label="Headings" style="width: 320px">
      ${entry('usage', 'href="#usage" level="1"')}${entry('install', 'href="#install" level="2" current="location"')}${entry('presets', 'level="3"')}
      ${entry('plain', 'current')}${entry('link', 'href="#link" current')}</h5-entry-list>`);
    const cdp = await page.context().newCDPSession(page);
    const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { role?: { value: string }; name?: { value: string }; properties?: { name: string; value: { value: unknown } }[] }[] };
    await cdp.detach();
    // Without a level Chromium gives a list item level 1 by itself.
    const levels = nodes.filter((n) => n.role?.value === 'listitem').map((n) => n.properties?.find((p) => p.name === 'level')?.value.value ?? '-');
    expect({ design, levels }).toEqual({ design, levels: [1, 2, 3, 1, 1] });
    expect({ design, ...await page.evaluate(() => {
      const entries = [...document.querySelectorAll('h5-entry')];
      const left = (e: Element) => Math.round(e.shadowRoot!.querySelector('[part="title"]')!.getBoundingClientRect().left);
      return {
        steps: [left(entries[1]!) - left(entries[0]!), left(entries[2]!) - left(entries[1]!), left(entries[3]!) - left(entries[0]!)],
        current: entries.map((e) => e.shadowRoot!.querySelector('[part="main"]')!.getAttribute('aria-current')),
        marked: entries.map((e) => e.shadowRoot!.querySelector('[part~="entry"]')!.getAttribute('part')!.includes('current')),
      };
    }) }).toEqual({ design, steps: [STEP[design], STEP[design], 0], current: [null, 'location', null, 'true', 'page'], marked: [false, true, false, true, true] });
    await page.close();
  }
}, 60_000);

/** The step of a level, of each design. */
const STEP: Record<string, number> = { material: 16, compact: 12, carbon: 16, headless: 16 };

// Verifies: CMP-navigation-category
test.skipIf(!browser)('a folded group heading with the current entry keeps the container of the current entry on hover; another heading takes the tint of the hover, in every design and headless', async () => {
  for (const design of LOOKS) {
    const page = await open(design, `<h5-entry-list label="Containers">
      <h5-entry-group label="brood" foldable>${entry('web', 'current')}</h5-entry-group>
      <h5-entry-group label="notes" foldable>${entry('api')}</h5-entry-group></h5-entry-list>`);
    const heading = (label: string) => page.locator(`h5-entry-group[label="${label}"]`).locator('[part~="heading"]');
    const background = (label: string) => heading(label).evaluate((h) => getComputedStyle(h).backgroundColor);
    // The mouse away from the list, at the foot of the page.
    await page.mouse.move(0, page.viewportSize()!.height - 1);
    const current = await background('brood'), plain = await background('notes');
    await heading('brood').hover();
    const currentHovered = await background('brood');
    await heading('notes').hover();
    const plainHovered = await background('notes');
    expect({ design, current: currentHovered, tinted: plainHovered !== plain }).toEqual({ design, current, tinted: true });
    await page.close();
  }
}, 60_000);
