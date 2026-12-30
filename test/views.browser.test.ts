/**
 * List, tree and data table on the design plugin in a real browser (ARCH-framework-and-designs):
 * headless without a design, with their parts, keys, form values and names; the active item, the
 * selection and the sorted column shown by shape, glyphs in place of the icons.
 */
import { expect, test } from 'bun:test';
import { browser, engines, open } from './browser/page';

const BODY = `<form id="f">
  <h5-list id="l" name="l" label="Size"><option value="s">Small</option><option value="m" selected>Medium</option>
    <optgroup label="Big"><option value="l">Large</option></optgroup></h5-list>
  <h5-list id="lm" name="lm" label="Sizes" multiple><option value="s" selected>Small</option><option value="m">Medium</option></h5-list>
  <h5-tree id="t" name="t" label="Files"></h5-tree>
</form>
<h5-data-table id="d" label="People" selectable="multiple" page-size="2"></h5-data-table>`;
const COMPONENTS = ['l', 'lm', 't', 'd'];
type Table = HTMLElement & { columns: unknown[]; rows: unknown[]; updateComplete: Promise<unknown> };
type Tree = HTMLElement & { items: unknown[]; updateComplete: Promise<unknown> };

// Verifies: ARCH-framework-and-designs, ACC-wcag-in-the-framework
test.skipIf(!browser)('without a design the list, tree and data table render headless, with their parts, keys and form values in every browser, and their names in Chromium', async () => {
  for (const engine of engines) {
    const page = await open('headless', BODY, engine);
    await page.setViewportSize({ width: 900, height: 800 });
    await page.evaluate(async () => {
      const t = document.querySelector<Tree>('#t')!;
      t.items = [{ value: 'src', label: 'src', children: [{ value: 'a', label: 'a.ts' }, { value: 'b', label: 'b.ts' }] }, { value: 'doc', label: 'README' }];
      const d = document.querySelector<Table>('#d')!;
      d.columns = [{ key: 'name', label: 'Name' }, { key: 'age', label: 'Age', type: 'number', align: 'end' }];
      d.rows = [{ id: '1', name: 'Ann', age: 31 }, { id: '2', name: 'Bo', age: 25 }, { id: '3', name: 'Cy', age: 40 }];
      await Promise.all([t.updateComplete, d.updateComplete]);
    });
    const parts = await page.evaluate((ids) => Object.fromEntries(ids.map((id) => [id,
      [...new Set([...document.querySelector(`#${id}`)!.shadowRoot!.querySelectorAll('[part]')].flatMap((e) => e.getAttribute('part')!.split(' ')))].sort()])), COMPONENTS);
    expect({ engine, parts }).toEqual({ engine, parts: {
      l: ['check', 'group', 'headline', 'label', 'list', 'mark', 'option', 'support', 'text'],
      lm: ['check', 'headline', 'label', 'list', 'mark', 'option', 'support', 'text'],
      t: ['check', 'headline', 'item', 'label', 'mark', 'support', 'toggle', 'tree'],
      d: ['cell', 'check', 'footer', 'header', 'heading', 'heading-content', 'heading-text', 'label', 'mark', 'next', 'previous', 'range', 'row', 'scroll', 'select', 'sort', 'table'],
    } });

    // The list: options of 24 px at least, the selected one checked by a drawn mark, a box with
    // multiple; the focus rings the list and the active option.
    await page.locator('#l [part="list"]').focus();
    await page.keyboard.press('ArrowDown');
    const list = await page.evaluate(() => {
      const root = document.querySelector('#l')!.shadowRoot!, options = [...root.querySelectorAll('[part="option"]')];
      const many = document.querySelector('#lm')!.shadowRoot!.querySelector('[part="mark"]')!;
      return {
        high: options.every((o) => o.getBoundingClientRect().height >= 24),
        ring: getComputedStyle(root.querySelector('[part="list"]')!).outlineStyle,
        active: options.map((o) => getComputedStyle(o).outlineStyle),
        checked: options.map((o) => getComputedStyle(o.querySelector('[part="mark"]')!, '::after').borderRightStyle),
        box: getComputedStyle(many).borderTopStyle,
      };
    });
    expect({ engine, list }).toEqual({ engine, list: {
      high: true, ring: 'solid', active: ['none', 'none', 'solid'], checked: ['none', 'solid', 'none'], box: 'solid',
    } });
    await page.keyboard.press('Enter');
    await page.locator('#lm [part="list"]').focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press(' ');

    // The tree: "▸" on a collapsed branch, "▾" once ArrowRight opened it; ArrowDown and Enter
    // select the node inside, indented by its level.
    await page.locator('#t [part="tree"]').focus();
    const toggle = () => page.evaluate(() => getComputedStyle(document.querySelector('#t')!.shadowRoot!.querySelector('[part="toggle"]')!, '::before').content);
    const closed = await toggle();
    await page.keyboard.press('ArrowRight');
    const opened = await toggle();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    const indent = await page.evaluate(() => [...document.querySelector('#t')!.shadowRoot!.querySelectorAll('[part="item"]')].map((i) => parseFloat(getComputedStyle(i).paddingLeft)));
    expect({ engine, closed, opened, indent }).toEqual({ engine, closed: '"▸"', opened: '"▾"', indent: [4, 28, 28, 4] });
    const form = await page.evaluate(() => [...new FormData(document.querySelector('form')!)].map(([k, v]) => `${k}=${v as string}`));
    expect({ engine, form }).toEqual({ engine, form: ['l=l', 'lm=s', 'lm=m', 't=a'] });

    // The data table: a press on a heading sorts, a triangle drawn by its shape points up, then
    // down; the box of a row checks it; the buttons of the pages draw glyphs.
    const heading = page.locator('#d th[part="heading"]').nth(0);
    const triangle = () => heading.evaluate((e) => ((s) => [e.getAttribute('aria-sort'), s.content, s.borderBottomStyle, s.borderTopStyle])(getComputedStyle(e.querySelector('[part="heading-content"]')!, '::after')));
    await heading.click();
    const up = await triangle();
    await heading.click();
    const down = await triangle();
    expect({ engine, up, down }).toEqual({ engine, up: ['ascending', '""', 'solid', 'none'], down: ['descending', '""', 'none', 'solid'] });
    await page.locator('#d td[part~="select"]').first().click();
    const table = await page.locator('#d').evaluate((e) => {
      const root = e.shadowRoot!, row = root.querySelector('tbody [part="row"]')!;
      return {
        selected: [row.getAttribute('aria-selected'), getComputedStyle(row.querySelector('[part="cell"]')!).fontWeight, getComputedStyle(row.querySelector('[part="mark"]')!, '::after').borderRightStyle],
        glyphs: [...root.querySelectorAll('h5-icon-button svg')].map((s) => s.textContent!.trim()),
        high: [...root.querySelectorAll('td, th')].every((c) => c.getBoundingClientRect().height >= 24),
      };
    });
    expect({ engine, table }).toEqual({ engine, table: { selected: ['true', '700', 'solid'], glyphs: ['‹', '›'], high: true } });
    // The box of the heading checks all rows, and draws its check itself.
    await page.locator('#d th [part="mark"]').click();
    const all = await page.locator('#d th [part="mark"]').evaluate((m) => [m.getAttribute('aria-checked'), getComputedStyle(m, '::after').borderRightStyle]);
    expect({ engine, all }).toEqual({ engine, all: ['true', 'solid'] });
    // Next shows the last row of the names sorted down.
    await page.locator('#d h5-icon-button[part="next"]').click();
    const next = await page.locator('#d').evaluate((e) => [...e.shadowRoot!.querySelectorAll('tbody [part="cell"]:not([part~="select"])')].map((c) => c.textContent!.trim()));
    expect({ engine, next }).toEqual({ engine, next: ['Ann', '31'] });

    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page);
      const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { role?: { value: string }; name?: { value: string }; ignored?: boolean }[] };
      const named = (role: string) => nodes.filter((n) => !n.ignored && n.role?.value === role).map((n) => n.name?.value).sort();
      expect({ listbox: named('listbox'), tree: named('tree'), grid: named('grid'), columnheader: named('columnheader'), button: named('button') }).toEqual({
        listbox: ['Size', 'Sizes'], tree: ['Files'], grid: ['People'], columnheader: ['Age', 'Name', 'Select all rows'], button: ['Next page', 'Previous page'],
      });
    }
    await page.close();
  }
}, 120_000);
