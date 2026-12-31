/**
 * The shortcuts, end texts, lines and separators of the menu in a real browser (CMP-menu-shortcuts,
 * CMP-menu-end-text, CMP-menu-lines): where each is drawn and in which color, what the keys do,
 * what Chromium's accessibility tree reads, and where the keyboard stays when the items change.
 */
import { expect, test } from 'bun:test';
import type { Page } from 'playwright-core';
import { LOOKS, browser, engines, open, type Engine, type Look } from './browser/page';

const BODY = `<h5-menu id="m"><button type="button" slot="trigger" id="trigger">Model</button>
  <p>Latest 30</p>
  <option value="rename" data-shortcut="r" data-supporting="Give it a name" data-end="F2">Rename</option>
  <hr>
  <option value="opus" data-shortcut="1">Opus</option>
  <option value="sonnet" data-shortcut="2">Sonnet</option>
  <option value="copy">Copy</option>
  <option value="paste" data-shortcut="p" disabled>Paste</option>
  <option value="print" data-shortcut=" ">Print</option>
  <option value="zoom" data-shortcut="+">Zoom in</option>
  <h5-menu label="Effort" shortcut="e" end="High"><p>Speed</p>
    <option value="low" data-shortcut="l">Low</option><option value="high">High</option></h5-menu>
</h5-menu><button id="after">After</button>`;

/** A page with the menu, its action events recorded. */
async function page(look: Look, engine?: Engine) {
  const p = await open(look, BODY, engine);
  await p.setViewportSize({ width: 800, height: 700 });
  await p.evaluate(() => {
    const w = window as unknown as { events: string[] };
    w.events = [];
    document.addEventListener('action', (e) => w.events.push((e as CustomEvent<{ value: string }>).detail.value));
  });
  return p;
}
const events = (p: Page) => p.evaluate(() => (window as unknown as { events: string[] }).events.splice(0));
const settle = (p: Page) => p.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 50))));

/** Which menus are open, from the outermost, and the label of the item with the focus. */
const state = (p: Page) => p.locator('#m').evaluate((host) => {
  const root = host.shadowRoot!, focused = root.activeElement;
  return {
    open: [...root.querySelectorAll('[part~="menu"]')].filter((m) => m.matches(':popover-open')).length,
    focus: focused?.querySelector('[part="label"]')?.textContent ?? (document.activeElement?.id || null),
  };
});

/** Opens the menu from its trigger with Enter. */
async function openMenu(p: Page) {
  await p.locator('#trigger').focus();
  await p.keyboard.press('Enter');
  await settle(p);
}

// Verifies: CMP-menu-shortcuts, CMP-menu-end-text, CMP-menu-lines
test.skipIf(!browser)('the end text after the label and the shortcut after it, before the arrow, on the first line; both, the lines, and the second line in one color; the separator a line of its own, in every design and headless', async () => {
  const wrong: string[] = [];
  for (const look of LOOKS) {
    const p = await page(look);
    await openMenu(p);
    const got = await p.locator('#m').evaluate((host, headless) => {
      const root = host.shadowRoot!, box = (e: Element | null) => e!.getBoundingClientRect();
      // The box of the text itself: the end text and the shortcut may be higher than their line.
      const ink = (e: Element | null) => { const r = document.createRange(); r.selectNodeContents(e!); return r.getBoundingClientRect(); };
      const color = (e: Element | null) => getComputedStyle(e!).color;
      const [rename, , , , , , , effort] = [...root.querySelectorAll('[part="option"]')] as HTMLElement[];
      const opus = root.querySelectorAll('[part="option"]')[1]!;
      const label = ink(rename!.querySelector('[part="label"]')), end = ink(rename!.querySelector('[part="end"]'));
      const shortcut = ink(rename!.querySelector('[part="shortcut"]')), mid = (r: DOMRect) => (r.top + r.bottom) / 2;
      const eEnd = box(effort!.querySelector('[part="end"]')), eShortcut = box(effort!.querySelector('[part="shortcut"]'));
      const arrow = box(effort!.querySelector('[part="arrow"]'));
      const line = root.querySelector('[part="line"]')!, separator = root.querySelector('[part="separator"]')!;
      const supporting = color(rename!.querySelector('[part="supporting"]'));
      const sep = box(separator), lineBox = box(line);
      return {
        drawn: [label, end, shortcut].every((r) => r.width > 0 && r.height > 0),
        order: label.right <= end.left && end.right <= shortcut.left && eEnd.right <= eShortcut.left && eShortcut.right <= arrow.left,
        firstLine: Math.abs(mid(end) - mid(label)) < 2 && Math.abs(mid(shortcut) - mid(label)) < 2,
        colors: [color(rename!.querySelector('[part="end"]')), color(rename!.querySelector('[part="shortcut"]')), color(line)].every((c) => c === supporting),
        // Headless leaves both in the color of the text.
        notLabel: supporting !== color(rename!.querySelector('[part="label"]')) || headless,
        line: lineBox.height >= box(opus).height - 1 && line.textContent === 'Latest 30',
        separator: sep.height === 1 && sep.top >= box(rename!).bottom && sep.bottom <= box(opus).top
          && getComputedStyle(separator).backgroundColor !== 'rgba(0, 0, 0, 0)' && separator.getAttribute('role') === 'separator',
      };
    }, look === 'headless');
    const expected = { drawn: true, order: true, firstLine: true, colors: true, notLabel: true, line: true, separator: true };
    if (JSON.stringify(got) !== JSON.stringify(expected)) wrong.push(`${look}: ${JSON.stringify(got)}`);
    await p.close();
  }
  expect(wrong).toEqual([]);
}, 60_000);

// Verifies: CMP-menu-shortcuts, CMP-menu-lines
test.skipIf(!browser)('a shortcut chooses its item or opens its submenu, also in a submenu, that of a disabled item does nothing, other keys search; the arrows pass over lines and separators, a press on them leaves the menu open, in every engine', async () => {
  const wrong: string[] = [];
  for (const engine of engines) for (const look of engine === 'chromium' ? LOOKS : (['headless'] as const)) {
    const p = await page(look, engine), steps: unknown[] = [];
    const step = async (name: string, keys: string[]) => {
      for (const key of keys) await p.keyboard.press(key);
      await settle(p);
      steps.push([name, await state(p), await events(p)]);
    };
    await openMenu(p);
    steps.push(['open', await state(p), await events(p)]);
    await step('2', ['2']);
    await openMenu(p);
    await step('P', ['Shift+P']);
    await step('c', ['c']);
    await step('arrows', ['Home', 'ArrowDown']);
    await step('up', ['ArrowUp']);
    await step('End', ['End']);
    await step('E', ['Shift+E']);
    await step('L', ['Shift+L']);
    await openMenu(p);
    await p.locator('#m').locator('[part="line"]').first().click();
    await p.locator('#m').locator('[part="separator"]').click();
    await settle(p);
    steps.push(['press', await state(p), await events(p)]);
    const expected = [
      ['open', { open: 1, focus: 'Rename' }, []],
      ['2', { open: 0, focus: 'trigger' }, ['sonnet']],
      ['P', { open: 1, focus: 'Rename' }, []],
      ['c', { open: 1, focus: 'Copy' }, []],
      ['arrows', { open: 1, focus: 'Opus' }, []],
      ['up', { open: 1, focus: 'Rename' }, []],
      ['End', { open: 1, focus: 'Effort' }, []],
      ['E', { open: 2, focus: 'Low' }, []],
      ['L', { open: 0, focus: 'trigger' }, ['low']],
      ['press', { open: 1, focus: 'Rename' }, []],
    ];
    if (JSON.stringify(steps) !== JSON.stringify(expected)) wrong.push(`${engine} ${look}: ${JSON.stringify(steps)}`);
    await p.close();
  }
  expect(wrong).toEqual([]);
}, 120_000);

interface AxNode { ignored: boolean; role?: { value: string }; name?: { value: string }; description?: { value: string }; properties?: { name: string; value: { value: unknown } }[] }

/** The menus, items and separators in Chromium's accessibility tree. */
async function tree(p: Page) {
  const cdp = await p.context().newCDPSession(p);
  const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: AxNode[] };
  await cdp.detach();
  return nodes.filter((n) => !n.ignored && ['menu', 'menuitem', 'separator'].includes(n.role?.value ?? ''))
    .map((n) => [n.role!.value, n.name?.value ?? '', n.description?.value ?? '', n.properties?.find((q) => q.name === 'keyshortcuts')?.value.value ?? '']);
}

// Verifies: CMP-menu-shortcuts, CMP-menu-end-text, CMP-menu-lines
test.skipIf(!browser)('the item named by its label alone, described by its second line and then its end text, with its shortcut, + by its name and a space none; the menu and the submenu described by their lines; the separator a separator, in every design and headless', async () => {
  const wrong: string[] = [];
  for (const look of LOOKS) {
    const p = await page(look);
    await openMenu(p);
    await p.keyboard.press('Shift+E');
    await settle(p);
    const got = await tree(p);
    const expected = [
      ['menu', 'Model', 'Latest 30', ''],
      ['menuitem', 'Rename', 'Give it a name F2', 'r'],
      ['separator', '', '', ''],
      ['menuitem', 'Opus', '', '1'],
      ['menuitem', 'Sonnet', '', '2'],
      ['menuitem', 'Copy', '', ''],
      ['menuitem', 'Paste', '', 'p'],
      ['menuitem', 'Print', '', ''],
      ['menuitem', 'Zoom in', '', 'Plus'],
      ['menuitem', 'Effort', 'High', 'e'],
      ['menu', 'Effort', 'Speed', ''],
      ['menuitem', 'Low', '', 'l'],
      ['menuitem', 'High', '', ''],
    ];
    if (JSON.stringify(got) !== JSON.stringify(expected)) wrong.push(`${look}: ${JSON.stringify(got)}`);
    await p.close();
  }
  expect(wrong).toEqual([]);
}, 60_000);

// Verifies: CMP-menu-lines
test.skipIf(!browser)('a changed line is said in the live region of the menu, also in a submenu while an item comes before its item, but not the lines of a submenu that opens; an item added before the one with the keyboard leaves it there, one removed moves it to the first item, none left returns the focus to the trigger, in every design and headless', async () => {
  const wrong: string[] = [];
  for (const look of LOOKS) {
    const p = await page(look), steps: unknown[] = [];
    const status = () => p.locator('#m').evaluate((host) => {
      const live = host.shadowRoot!.querySelector('[role="status"]')!;
      return [live.textContent!.trim(), live.getBoundingClientRect().width <= 1];
    });
    await openMenu(p);
    await p.keyboard.press('ArrowDown');
    await p.keyboard.press('ArrowDown');
    await settle(p);
    steps.push(['open', await state(p), await status()]);
    // The item keeps its element: the focus does not leave it, not even for a moment.
    await p.locator('#m').evaluate((host) => host.shadowRoot!.addEventListener('focusout', () => (window as unknown as { events: string[] }).events.push('focusout')));
    await p.evaluate(() => {
      const menu = document.querySelector('#m')!, haiku = document.createElement('option');
      haiku.value = 'haiku';
      haiku.textContent = 'Haiku';
      menu.querySelector('option[value="opus"]')!.before(haiku);
      menu.querySelector('p')!.textContent = 'Latest 31';
    });
    await settle(p);
    steps.push(['added', await state(p), await status(), await events(p)]);
    await p.evaluate(() => document.querySelector('#m option[value="sonnet"]')!.remove());
    await settle(p);
    steps.push(['removed', await state(p), await status()]);
    await p.keyboard.press('End');
    await p.keyboard.press('Shift+E');
    await settle(p);
    steps.push(['submenu', await state(p), await status()]);
    // An item that comes before the one of the open submenu at once: the change is still said.
    await p.evaluate(() => {
      document.querySelector('#m h5-menu p')!.textContent = 'Fast';
      document.querySelector('#m h5-menu')!.before(Object.assign(document.createElement('option'), { textContent: 'Cut' }));
    });
    await settle(p);
    steps.push(['its line', await state(p), await status()]);
    // Nothing left to show: the menu closes, the focus returns to the trigger.
    await p.evaluate(() => { for (const e of document.querySelectorAll('#m > :not([slot])')) e.remove(); });
    await settle(p);
    steps.push(['empty', await state(p), await status()]);
    const expected = [
      ['open', { open: 1, focus: 'Sonnet' }, ['', true]],
      ['added', { open: 1, focus: 'Sonnet' }, ['Latest 31', true], []],
      ['removed', { open: 1, focus: 'Rename' }, ['Latest 31', true]],
      ['submenu', { open: 2, focus: 'Low' }, ['Latest 31', true]],
      ['its line', { open: 2, focus: 'Low' }, ['Fast', true]],
      ['empty', { open: 0, focus: 'trigger' }, ['', true]],
    ];
    if (JSON.stringify(steps) !== JSON.stringify(expected)) wrong.push(`${look}: ${JSON.stringify(steps)}`);
    await p.close();
  }
  expect(wrong).toEqual([]);
}, 60_000);

// Verifies: CMP-menu-lines
test.skipIf(!browser)('a menu of lines alone opens with the keyboard on the menu itself, ringed; the first item that comes takes it; a line that changes, goes, and comes again is said each time, in every design and headless', async () => {
  const wrong: string[] = [];
  for (const look of LOOKS) {
    const p = await open(look, '<h5-menu id="m"><button type="button" slot="trigger" id="trigger">Find</button><p>Reading…</p></h5-menu>'), steps: unknown[] = [];
    const status = () => p.locator('#m').evaluate((host) => host.shadowRoot!.querySelector('[role="status"]')!.textContent!.trim());
    // Ringed while it has the keyboard itself.
    const menu = () => p.locator('#m').evaluate((host) => {
      const list = host.shadowRoot!.querySelector('[part="menu"]')!;
      const style = getComputedStyle(list);
      return list.matches(':focus') ? style.outlineStyle === 'solid' && parseFloat(style.outlineWidth) >= 2 : null;
    });
    const change = async (name: string, script: string) => {
      await p.evaluate(script);
      await settle(p);
      steps.push([name, await state(p), await status()]);
    };
    await openMenu(p);
    steps.push(['open', await state(p), await status()], await menu());
    await change('item', `document.querySelector('#m').append(Object.assign(document.createElement('option'), { textContent: 'Opus' }))`);
    steps.push(await menu());
    await change('changed', `document.querySelector('#m p').textContent = 'None found'`);
    await change('gone', `document.querySelector('#m p').remove()`);
    await change('back', `document.querySelector('#m').prepend(Object.assign(document.createElement('p'), { textContent: 'None found' }))`);
    await p.keyboard.press('Escape');
    await settle(p);
    steps.push(['Escape', await state(p), await status()]);
    const expected = [
      ['open', { open: 1, focus: 'm' }, ''], true,
      ['item', { open: 1, focus: 'Opus' }, ''], null,
      ['changed', { open: 1, focus: 'Opus' }, 'None found'],
      ['gone', { open: 1, focus: 'Opus' }, ''],
      ['back', { open: 1, focus: 'Opus' }, 'None found'],
      ['Escape', { open: 0, focus: 'trigger' }, ''],
    ];
    if (JSON.stringify(steps) !== JSON.stringify(expected)) wrong.push(`${look}: ${JSON.stringify(steps)}`);
    await p.close();
  }
  expect(wrong).toEqual([]);
}, 60_000);
