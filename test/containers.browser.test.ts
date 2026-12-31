/**
 * Dialog, tabs, breadcrumbs and entry list on the design plugin in a real browser
 * (ARCH-framework-and-designs): headless without a design, with their parts, keys and names; the
 * selected tab, the current entry and the parts of the path shown by shape, glyphs in place of the
 * icons.
 */
import { expect, test } from 'bun:test';
import { browser, engines, open } from './browser/page';

const BODY = `<h5-tabs id="t" label="Views"><option value="a">One</option><option value="b">Two</option><option value="c" disabled>Three</option>
  <p slot="a">First</p><p slot="b">Second</p></h5-tabs>
<div style="width:260px"><h5-breadcrumbs id="b"><a href="#home">Home</a><option value="docs">Documents</option><option value="y">Year 2026</option>
  <option value="m">Month of March</option><a href="#here">Here</a></h5-breadcrumbs></div>
<h5-entry-list id="e" label="Places"><h5-entry id="e1" value="inbox" current>Inbox</h5-entry>
  <h5-entry-group id="g" label="Archive" foldable open><h5-entry id="e2" value="old">Old</h5-entry></h5-entry-group></h5-entry-list>
<button id="opener">Delete</button><h5-dialog id="d" headline="Delete?"><p>For good.</p><button slot="actions" value="ok">OK</button></h5-dialog>`;
const COMPONENTS = ['t', 'b', 'e1', 'g', 'd'];

// Verifies: ARCH-framework-and-designs, ACC-wcag-in-the-framework
test.skipIf(!browser)('without a design the dialog, tabs, breadcrumbs and entry list render headless, with their parts and keys in every browser, and their names in Chromium', async () => {
  for (const engine of engines) {
    const page = await open('headless', BODY, engine);
    await page.setViewportSize({ width: 900, height: 700 });
    await page.waitForTimeout(200);
    const parts = await page.evaluate((ids) => Object.fromEntries(ids.map((id) => [id,
      [...new Set([...document.querySelector(`#${id}`)!.shadowRoot!.querySelectorAll('[part]')].flatMap((e) => e.getAttribute('part')!.split(' ')))].sort()])), COMPONENTS);
    expect({ engine, parts }).toEqual({ engine, parts: {
      t: ['indicator', 'label', 'list', 'panel', 'selected', 'tab'],
      b: ['current', 'item', 'last', 'list', 'more', 'part', 'separator'],
      e1: ['actions', 'body', 'current', 'entry', 'figures', 'icon', 'main', 'supporting', 'tag', 'title'],
      g: ['chevron', 'count', 'entries', 'heading', 'label'],
      d: ['actions', 'container', 'content', 'headline'],
    } });

    // The tabs: the selected one bold above a bar; ArrowRight moves and selects, skipping none but
    // the disabled; the focus rings the tab.
    await page.locator('#t button').first().focus();
    await page.keyboard.press('ArrowRight');
    const tabs = await page.locator('#t').evaluate((e) => {
      const root = e.shadowRoot!, tabs = [...root.querySelectorAll('button')];
      return {
        selected: tabs.map((b) => b.getAttribute('aria-selected')),
        bold: tabs.map((b) => getComputedStyle(b).fontWeight),
        bar: ((i) => [getComputedStyle(i).height, getComputedStyle(i).backgroundColor === getComputedStyle(i.parentElement!).color])(root.querySelector('[part="indicator"]')!),
        ring: getComputedStyle(root.activeElement!).outlineStyle,
        high: tabs.every((b) => b.getBoundingClientRect().height >= 24),
        panel: [...root.querySelectorAll('[part="panel"]')].map((p) => (p as HTMLElement).hidden),
      };
    });
    expect({ engine, tabs }).toEqual({ engine, tabs: {
      selected: ['false', 'true', 'false'], bold: ['400', '700', '400'], bar: ['3px', true], ring: 'solid', high: true, panel: [true, false],
    } });
    // Once more: past the disabled tab, back to the first.
    await page.keyboard.press('ArrowRight');
    const wrapped = await page.locator('#t').evaluate((e) => [...e.shadowRoot!.querySelectorAll('button')].map((b) => b.getAttribute('aria-selected')));
    expect({ engine, wrapped }).toEqual({ engine, wrapped: ['true', 'false', 'false'] });

    // The breadcrumbs: the path folds into a menu behind "…"; the parts that go back are
    // underlined, "/" stands between them.
    const crumbs = await page.locator('#b').evaluate(async (e) => {
      const root = e.shadowRoot!;
      await new Promise((r) => setTimeout(r, 100));
      return {
        separator: root.querySelector('[part~="separator"]')!.textContent!.trim(),
        more: root.querySelector('[part~="more"] h5-icon-button svg')!.textContent!.trim(),
        folded: root.querySelectorAll('[part~="more"] option').length > 0,
        underline: getComputedStyle(root.querySelector('a[part~="part"]')!).textDecorationLine,
        current: getComputedStyle(root.querySelector('[part~="current"]')!).textDecorationLine,
        high: [...root.querySelectorAll('a[part~="part"], button[part~="part"], [part~="more"] h5-icon-button')].every((p) => p.getBoundingClientRect().height >= 24),
      };
    });
    expect({ engine, crumbs }).toEqual({ engine, crumbs: { separator: '/', more: '…', folded: true, underline: 'underline', current: 'none', high: true } });
    // Enter on "…" opens the menu of the folded parts.
    await page.locator('#b [part~="more"] h5-icon-button').focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    expect({ engine, menu: await page.locator('#b').evaluate((e) => (e.shadowRoot!.querySelector('h5-menu') as HTMLElement & { open: boolean }).open) }).toEqual({ engine, menu: true });
    await page.keyboard.press('Escape');

    // The entry list: the current entry bold with a bar at its start; the group folds by its
    // heading, whose glyph turns.
    const entries = await page.evaluate(() => {
      const e1 = document.querySelector('#e1')!.shadowRoot!, g = document.querySelector('#g')!.shadowRoot!;
      const bar = getComputedStyle(e1.querySelector('[part~="entry"]')!, '::before');
      return { bold: getComputedStyle(e1.querySelector('[part="title"]')!).fontWeight, bar: [bar.width, bar.backgroundColor !== 'rgba(0, 0, 0, 0)'],
        chevron: g.querySelector('[part="chevron"]')!.textContent!.trim(),
        high: [e1.querySelector('[part="main"]')!, g.querySelector('[part~="heading"]')!].every((p) => p.getBoundingClientRect().height >= 24) };
    });
    expect({ engine, entries }).toEqual({ engine, entries: { bold: '700', bar: ['4px', true], chevron: '▾', high: true } });
    await page.locator('#g button[part~="heading"]').click();
    const folded = await page.locator('#g').evaluate((e) => [e.hasAttribute('open'), getComputedStyle(e.shadowRoot!.querySelector('[part="chevron"]')!).transform !== 'none']);
    expect({ engine, folded }).toEqual({ engine, folded: [false, true] });
    await page.locator('#g button[part~="heading"]').click();
    // ArrowDown moves the focus on, to the heading of the group.
    await page.locator('#e1 [part="main"]').focus();
    await page.keyboard.press('ArrowDown');
    expect({ engine, focused: await page.evaluate(() => document.activeElement?.id) }).toEqual({ engine, focused: 'g' });

    // The dialog: framed, the headline bold; an action with a value closes it.
    await page.evaluate(() => (document.querySelector('#d') as HTMLElement & { show(): void }).show());
    const dialog = await page.locator('#d').evaluate((e) => {
      const c = e.shadowRoot!.querySelector('dialog')!;
      return { open: c.open, modal: c.matches(':modal'), border: getComputedStyle(c).borderTopStyle, headline: getComputedStyle(e.shadowRoot!.querySelector('[part="headline"]')!).fontWeight };
    });
    expect({ engine, dialog }).toEqual({ engine, dialog: { open: true, modal: true, border: 'solid', headline: '700' } });

    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page);
      const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { role?: { value: string }; name?: { value: string }; ignored?: boolean }[] };
      const named = (role: string) => nodes.filter((n) => !n.ignored && n.role?.value === role).map((n) => n.name?.value).sort();
      expect({ dialog: named('dialog'), button: named('button') }).toEqual({ dialog: ['Delete?'], button: ['OK'] });
    }
    await page.locator('#d button[value="ok"]').click();
    expect({ engine, closed: await page.locator('#d').evaluate((e) => e.shadowRoot!.querySelector('dialog')!.open) }).toEqual({ engine, closed: false });
    // Opened by a button, Escape closes it, and the focus goes back to the button.
    await page.evaluate(() => document.querySelector('#opener')!.addEventListener('click', () => (document.querySelector('#d') as HTMLElement & { show(): void }).show()));
    await page.locator('#opener').click();
    await page.waitForTimeout(100);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    const escaped = await page.evaluate(() => [document.querySelector('#d')!.shadowRoot!.querySelector('dialog')!.open, document.activeElement?.id]);
    expect({ engine, escaped }).toEqual({ engine, escaped: [false, 'opener'] });

    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page);
      const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { role?: { value: string }; name?: { value: string }; ignored?: boolean }[] };
      const named = (role: string) => nodes.filter((n) => !n.ignored && n.role?.value === role).map((n) => n.name?.value).sort();
      expect({ tablist: named('tablist'), tab: named('tab'), navigation: named('navigation'), list: named('list'), button: named('button') }).toEqual({
        tablist: ['Views'], tab: ['One', 'Three', 'Two'], navigation: ['Breadcrumbs'], list: ['', 'Archive', 'Places'], button: ['Archive', 'Delete', 'Inbox', 'Old', 'Show more of the path'],
      });
    }
    await page.close();
  }
}, 120_000);

// Verifies: ARCH-framework-and-designs
test.skipIf(!browser)('the breadcrumbs fold anew when a design is installed after they rendered headless', async () => {
  const page = await open('headless', `<div style="width:420px"><h5-breadcrumbs id="b"><a href="#home">Home</a><option value="docs">Documents</option>
    <option value="y">Year 2026</option><option value="m">Month of March</option><a href="#here">Here</a></h5-breadcrumbs></div>`);
  await page.waitForTimeout(200);
  const folded = () => page.locator('#b').evaluate((e) => e.shadowRoot!.querySelectorAll('[part~="more"] option').length);
  const before = await folded();
  await page.evaluate(async () => {
    const { install } = await import('/headless/facet.js' as string) as { install: (design: object) => void };
    const wide = new CSSStyleSheet();
    wide.replaceSync('[part~="part"] { padding-inline: 32px; }');
    // The headless look, with wider parts: the element keeps its width.
    install({ breadcrumbs: { styles: [...document.querySelector('#b')!.shadowRoot!.adoptedStyleSheets, wide] } });
  });
  await page.waitForTimeout(200);
  const after = await folded();
  expect({ before, more: after > before }).toEqual({ before, more: true });
  await page.close();
}, 60_000);

// Issue #55: the browser fires the close event of the native dialog as a task of its own, after
// the closing. A dialog shown again before it arrives stays open.
test.skipIf(!browser)('a dialog shown again at once stays open after the close event of its earlier closing, in every browser', async () => {
  const left: string[] = [];
  for (const engine of engines) {
    const page = await open('headless', '<h5-dialog id="d" headline="Delete?"><p>For good.</p><button slot="actions" value="ok">OK</button></h5-dialog>', engine);
    const got = await page.evaluate(async () => {
      type Dialog = HTMLElement & { show(): void; close(value?: string): void; open: boolean; returnValue: string; updateComplete: Promise<unknown> };
      const d = document.querySelector<Dialog>('#d')!;
      await d.updateComplete;
      const box = d.shadowRoot!.querySelector('dialog')!;
      // The close event of the native dialog, or after a second at most, so that a lost one fails.
      const late = () => new Promise<boolean>((r) => { box.addEventListener('close', () => r(true), { once: true }); setTimeout(() => r(false), 1000); });
      const closed: string[] = [];
      d.addEventListener('closed', () => closed.push(d.returnValue));
      const runs: string[] = [];
      for (let i = 0; i < 10; i++) {
        d.show(); d.close('ok'); d.show();
        if (!(await late())) runs.push(`run ${i}: no close event`);
        if (!d.open || !box.open) runs.push(`run ${i}: open ${d.open}, native ${box.open}`);
        d.close();
        if (!(await late())) runs.push(`run ${i}: no close event at its end`);
      }
      return { runs, closed };
    });
    // Each run reports closed once per closing, with its value: 'ok', then '' for the close() at
    // its end. The late event adds none and overwrites no value.
    const each = Array.from({ length: 20 }, (_, i) => (i % 2 ? '' : 'ok'));
    const closed = JSON.stringify(got.closed) === JSON.stringify(each) ? '' : ` closed ${JSON.stringify(got.closed)}`;
    if (got.runs.length || closed) left.push(`${engine}: ${got.runs.join('; ')}${closed}`);
    await page.close();
  }
  expect(left).toEqual([]);
}, 60_000);
