/**
 * The entry list in a real browser (CMP-entry-list-and-breadcrumbs): its roles and names, the
 * current entry, the keyboard between entries and their actions, and the focus when the page draws
 * the list again, in every design and browser.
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

// Verifies: CMP-entry-list-and-breadcrumbs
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

/** A page with a button before the list and one after it, and the list between them. */
const between = (list: string) => `<button aria-label="Before">Before</button>${list}<button aria-label="After">After</button>`;
/** Each key pressed in turn, from the button before the list, and where the focus is after each. */
async function walk(page: Page, keys: string[]) {
  const steps: string[] = [];
  for (const key of keys) {
    await page.keyboard.press(key);
    steps.push(await focused(page));
  }
  return steps;
}
const before = (page: Page) => page.locator('button[aria-label="Before"]').focus();
const action = (name: string) => `<h5-icon-button slot="actions" aria-label="${name}">${ICON}</h5-icon-button>`;

// Verifies: CMP-entry-list-and-breadcrumbs, G-3
test.skipIf(!browser)('without roving, Tab reaches every entry and each of its actions, in every browser', async () => {
  for (const engine of engines) {
    const page = await open('compact', between(`<h5-entry-list label="Workspaces">${entry('a', '', action('Stop a'))}${entry('b', 'current')}${entry('c', 'href="#c"')}</h5-entry-list>`), engine);
    await before(page);
    expect({ engine, steps: await walk(page, ['Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab']) })
      .toEqual({ engine, steps: ['a:main', 'Stop a', 'b:main', 'c:main', 'After', 'c:main', 'b:main'] });
    await page.close();
  }
}, 60_000);

// Verifies: CMP-entry-list-and-breadcrumbs, G-3
test.skipIf(!browser)('with roving, Tab reaches the current entry and its actions, then leaves; Shift+Tab comes back; the arrows and a new current entry move the stop, in every design, headless and browser', async () => {
  for (const engine of engines) {
    for (const design of LOOKS) {
      const page = await open(design, between(`<h5-entry-list label="Workspaces" roving>${entry('a', '', action('Stop a'))}${entry('b', 'current', action('Stop b'))}${entry('c', 'href="#c"')}</h5-entry-list>`), engine);
      const at = { design, engine };
      await before(page);
      expect({ ...at, steps: await walk(page, ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'ArrowDown', 'Tab', 'Shift+Tab', 'Shift+Tab']) })
        .toEqual({ ...at, steps: ['b:main', 'Stop b', 'After', 'Stop b', 'b:main', 'c:main', 'After', 'c:main', 'Before'] });
      // The page marks another entry as current: the stop goes to it, with its action.
      await page.evaluate(() => {
        document.querySelector('h5-entry[value="b"]')!.removeAttribute('current');
        document.querySelector('h5-entry[value="a"]')!.setAttribute('current', '');
      });
      await settle(page);
      expect({ ...at, steps: await walk(page, ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) })
        .toEqual({ ...at, steps: ['a:main', 'Stop a', 'After', 'Stop a', 'a:main', 'Before'] });
      await page.close();
    }
  }
}, 180_000);

// Verifies: CMP-entry-list-and-breadcrumbs
test.skipIf(!browser)('with roving and no current entry, Tab reaches the first, then the one focused last, also when the page draws the list again, in every browser', async () => {
  for (const engine of engines) {
    const page = await open('compact', between(`<h5-entry-list label="Workspaces" roving>${['a', 'b', 'c'].map((v) => entry(v)).join('')}</h5-entry-list>`), engine);
    await before(page);
    const first = await walk(page, ['Tab', 'ArrowDown', 'Tab', 'Shift+Tab']);
    // Drawn again with the focus elsewhere: the stop keeps its value, not its place.
    await page.locator('button[aria-label="After"]').focus();
    await page.evaluate(() => {
      const list = document.querySelector('h5-entry-list')!;
      list.innerHTML = ['x', 'y', 'b', 'c'].map((v) => `<h5-entry value="${v}">${v}</h5-entry>`).join('');
    });
    await settle(page);
    const again = await walk(page, ['Shift+Tab', 'Shift+Tab']);
    expect({ engine, first, again }).toEqual({ engine, first: ['a:main', 'b:main', 'After', 'b:main'], again: ['b:main', 'Before'] });
    await page.close();
  }
}, 60_000);

// Verifies: CMP-entry-list-and-breadcrumbs
test.skipIf(!browser)('with roving, an entry marked current with the focus inside leaves the stop with the focus, a click moves it, the actions of other entries stay out, and without roving every stop is back, in every browser', async () => {
  for (const engine of engines) {
    const page = await open('compact', between(`<h5-entry-list label="Headings" roving>${entry('a')}${entry('b', 'current', action('Stop b'))}${entry('c')}</h5-entry-list>`), engine);
    await before(page);
    const inside = await walk(page, ['Tab', 'ArrowDown']);
    await page.evaluate(() => {
      document.querySelector('h5-entry[value="b"]')!.removeAttribute('current');
      document.querySelector('h5-entry[value="a"]')!.setAttribute('current', 'location');
    });
    await settle(page);
    inside.push(...await walk(page, ['Tab', 'Shift+Tab']));
    // A click on an entry makes it the stop. The icon button of an entry that is not the stop sets
    // its own tabindex as it updates, and stays out of the order of Tab all the same.
    await page.locator('h5-entry[value="a"]').click();
    await page.evaluate(async () => {
      const stop = document.querySelector('h5-icon-button[aria-label="Stop b"]') as HTMLElement & { disabled: boolean };
      stop.disabled = true;
      await new Promise(requestAnimationFrame);
      stop.disabled = false;
    });
    await settle(page);
    await page.locator('button[aria-label="After"]').focus();
    const clicked = await walk(page, ['Shift+Tab', 'Shift+Tab']);
    await page.evaluate(() => { (document.querySelector('h5-entry-list') as unknown as { roving: boolean }).roving = false; });
    await settle(page);
    await before(page);
    const off = await walk(page, ['Tab', 'Tab', 'Tab', 'Tab', 'Tab']);
    expect({ engine, inside, clicked, off }).toEqual({ engine, inside: ['b:main', 'c:main', 'After', 'c:main'], clicked: ['a:main', 'Before'],
      off: ['a:main', 'b:main', 'Stop b', 'c:main', 'After'] });
    await page.close();
  }
}, 60_000);

// Verifies: CMP-entry-list-and-breadcrumbs
test.skipIf(!browser)('with roving, a folded group that holds the current entry is the stop by its heading, and takes the stop of an entry folded away, in every browser', async () => {
  for (const engine of engines) {
    const page = await open('compact', between(`<h5-entry-list label="Containers" roving>
      <h5-entry-group label="notes" foldable open>${entry('api')}</h5-entry-group>
      <h5-entry-group label="brood" foldable>${entry('db')}${entry('web', 'current')}</h5-entry-group></h5-entry-list>`), engine);
    const brood = 'h5-entry-group[label="brood"]';
    await before(page);
    // Unfolded by its heading, the heading keeps the stop it has the focus on.
    const folded = await walk(page, ['Tab', 'Tab', 'Shift+Tab', 'Enter', 'Tab', 'Shift+Tab']);
    // The focus on an entry moves the stop. With none current, folding the group with the focus
    // outside gives the stop to its heading, not to the first place.
    const unfolded = await walk(page, ['ArrowDown']);
    await page.evaluate(() => document.querySelector('h5-entry[value="web"]')!.removeAttribute('current'));
    await settle(page);
    unfolded.push(...await walk(page, ['Shift+Tab']));
    await page.evaluate((g) => { (document.querySelector(g) as unknown as { open: boolean }).open = false; }, brood);
    await settle(page);
    const away = await walk(page, ['Tab', 'Tab']);
    expect({ engine, folded, unfolded, away }).toEqual({ engine,
      folded: ['group brood:heading current', 'After', 'group brood:heading current', 'group brood:heading', 'After', 'group brood:heading'],
      unfolded: ['db:main', 'Before'], away: ['group brood:heading', 'After'] });
    await page.close();
  }
}, 60_000);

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

// Verifies: CMP-entry-list-and-breadcrumbs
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

/** Of each design: the size of the icon, its gap to the lines, and the padding before the title. */
const ICON_SIZE: Record<string, [number, number, number]> = { material: [24, 16, 16], compact: [16, 8, 8], carbon: [16, 24, 16], headless: [20, 8, 8] };
/** Of each design: the custom property of the color of its list icons; headless: the text's. */
const ICON_COLOR: Record<string, string> = { material: '--md-sys-color-on-surface-variant', compact: '--h5-compact-on-surface-muted', carbon: '--h5-carbon-text-secondary', headless: '' };

// Verifies: CMP-entry-list-and-breadcrumbs
test.skipIf(!browser)('an icon in the slot icon stands before the lines, sized by the design, centered on them, in its colors, and is not read, in every design and headless', async () => {
  // An icon with a name of its own: the entry hides it all the same.
  const icon = '<svg slot="icon" viewBox="0 0 24 24" role="img" aria-label="Folder"><path d="M4 4h16v16H4z"/></svg>';
  for (const design of LOOKS) {
    const page = await open(design, `<h5-entry-list label="Sections" style="width: 360px">
      ${entry('a', '', `${icon}<h5-tag slot="tag">New</h5-tag>`)}
      ${entry('b', 'current', `${icon}<span slot="supporting">Second</span><span slot="figures">1 %</span>`)}
      ${entry('c')}${entry('d', 'level="2"', icon)}
      ${entry('e', '', '<img slot="icon" alt="" width="48" height="48" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E">')}</h5-entry-list>`);
    const cdp = await page.context().newCDPSession(page);
    const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { ignored: boolean; name?: { value: string } }[] };
    await cdp.detach();
    const named = (await tree(page)).filter((n) => n.startsWith('button')).sort();
    expect({ design, named, read: nodes.filter((n) => !n.ignored && n.name?.value === 'Folder').length })
      .toEqual({ design, named: ['button: a New', 'button: b: Second 1 %', 'button: c', 'button: d', 'button: e'], read: 0 });
    const [size, gap, padding] = ICON_SIZE[design]!, step = STEP[design]!;
    const got = await page.evaluate((property) => {
      const probe = document.body.appendChild(document.createElement('span'));
      probe.style.color = property ? `var(${property})` : '';
      const token = getComputedStyle(probe).color;
      return [...document.querySelectorAll('h5-entry')].map((e) => {
        const part = (name: string) => e.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`)!, box = (name: string) => part(name).getBoundingClientRect();
        const svg = e.querySelector('[slot="icon"]')?.getBoundingClientRect(), title = box('title'), lines = [title, box('supporting'), box('figures')].filter((b) => b.height > 0);
        const middle = (Math.min(...lines.map((b) => b.top)) + Math.max(...lines.map((b) => b.bottom))) / 2;
        const fill = e.querySelector('svg') ? getComputedStyle(e.querySelector('svg')!).fill : null;
        return {
          size: svg ? [Math.round(svg.width), Math.round(svg.height)] : [], gap: svg ? Math.round(title.left - svg.right) : 0,
          centered: !svg || Math.abs(svg.top + svg.height / 2 - middle) <= 1, start: Math.round(title.left - box('entry').left),
          fill: fill === null || fill === (e.hasAttribute('current') || !token ? getComputedStyle(part('title')).color : token),
        };
      });
    }, ICON_COLOR[design]!);
    const shown = { size: [size, size], gap, centered: true, start: padding + size + gap, fill: true };
    // An icon of a size of its own, not an svg, takes the size of the design too.
    expect({ design, got }).toEqual({ design, got: [shown, shown, { size: [], gap: 0, centered: true, start: padding, fill: true }, { ...shown, start: padding + step + size + gap }, shown] });
    await page.close();
  }
}, 60_000);
