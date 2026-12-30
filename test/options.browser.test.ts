/**
 * Select, option field, chip area and menu on the design plugin in a real browser
 * (ARCH-framework-and-designs): headless without a design, with their parts, keys, form values and
 * names; the active option and the chosen ones shown by shape, glyphs in place of the icons.
 */
import { expect, test } from 'bun:test';
import { browser, engines, open } from './browser/page';

const BODY = `<form id="f">
  <h5-select id="s" name="s" label="Size" value="m"><option value="s">Small</option><option value="m">Medium</option>
    <optgroup label="Big"><option value="l">Large</option></optgroup></h5-select>
  <h5-field-option id="o" name="o" label="Fruit"><option value="apple">Apple</option><option value="mango">Mango</option><option value="pear">Pear</option></h5-field-option>
  <h5-field-option id="m" name="m" label="Fruits" multiple><option value="apple" selected>Apple</option><option value="mango" selected>Mango</option></h5-field-option>
  <h5-area-chip id="a" name="a" label="Tags"><option value="x" selected>Alpha</option><option value="y" selected>Beta</option></h5-area-chip>
</form>
<h5-menu id="u"><button type="button" slot="trigger">Edit</button><option value="cut">Cut</option>
  <h5-menu label="View"><optgroup label="Show" data-check="multiple"><option value="lines" selected>Lines</option></optgroup></h5-menu></h5-menu>`;
const COMPONENTS = ['s', 'o', 'm', 'a', 'u'];

// Verifies: ARCH-framework-and-designs, ACC-wcag-in-the-framework
test.skipIf(!browser)('without a design the select, option field, chip area and menu render headless, with their parts, keys and form values in every browser, and their names in Chromium', async () => {
  for (const engine of engines) {
    const page = await open('headless', BODY, engine);
    await page.setViewportSize({ width: 800, height: 700 });
    const parts = await page.evaluate((ids) => Object.fromEntries(ids.map((id) => [id,
      [...new Set([...document.querySelector(`#${id}`)!.shadowRoot!.querySelectorAll('[part]')].flatMap((e) => e.getAttribute('part')!.split(' ')))].sort()])), COMPONENTS);
    expect({ engine, parts }).toEqual({ engine, parts: {
      s: ['control', 'field', 'group', 'icon', 'label', 'menu', 'option', 'support', 'text'],
      o: ['button', 'field', 'icon', 'input', 'label', 'leading', 'menu', 'option', 'support', 'text', 'tooltip'],
      m: ['button', 'chip', 'chip-label', 'chips', 'clear', 'clear-icon', 'field', 'icon', 'input', 'label', 'leading', 'menu', 'option', 'remove', 'support', 'text', 'tooltip'],
      a: ['button', 'chip', 'chips', 'field', 'icon', 'input', 'label', 'leading', 'menu', 'option', 'support', 'text', 'tooltip'],
      u: ['arrow', 'check', 'group', 'label', 'menu', 'option', 'submenu', 'text', 'trigger'],
    } });

    // The select: a glyph in place of its icon; ArrowDown opens the list, whose options are 24 px
    // high at least, the active one ringed, the chosen one checked by a drawn mark.
    await page.locator('#s [role="combobox"]').focus();
    await page.keyboard.press('ArrowDown');
    const list = await page.locator('#s').evaluate((e) => {
      const root = e.shadowRoot!, options = [...root.querySelectorAll('[part="option"]')];
      return {
        glyph: getComputedStyle(root.querySelector('[part="field"]')!, '::after').content,
        open: root.querySelector('[part="menu"]')!.matches(':popover-open'),
        high: options.every((o) => o.getBoundingClientRect().height >= 24),
        active: options.map((o) => getComputedStyle(o).outlineStyle),
        chosen: options.map((o) => getComputedStyle(o, '::after').visibility),
      };
    });
    expect({ engine, list }).toEqual({ engine, list: {
      glyph: '"▾"', open: true, high: true, active: ['none', 'solid', 'none'], chosen: ['hidden', 'visible', 'hidden'],
    } });
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');

    // The option field: typing filters, the arrow and Enter choose; its button draws a glyph on a
    // target of 24 px.
    const button = await page.locator('#o [part="button"]').evaluate((e) => {
      const r = e.getBoundingClientRect();
      return [r.width >= 24, r.height >= 24, getComputedStyle(e, '::before').content];
    });
    expect({ engine, button }).toEqual({ engine, button: [true, true, '"▾"'] });
    await page.locator('#o input').focus();
    await page.keyboard.type('pe');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');

    // With multiple, the chosen values are framed with a drawn cross above the input; Backspace in
    // the empty input removes the last one.
    const chips = await page.locator('#m').evaluate((e) => {
      const root = e.shadowRoot!, chip = root.querySelector('[part="chip"]')!, input = root.querySelector('input')!;
      return [getComputedStyle(chip).borderTopStyle, getComputedStyle(chip, '::after').content, chip.getBoundingClientRect().height >= 24,
        chip.getBoundingClientRect().bottom <= input.getBoundingClientRect().top];
    });
    expect({ engine, chips }).toEqual({ engine, chips: ['solid', '"×"', true, true] });
    await page.locator('#m input').focus();
    await page.keyboard.press('Backspace');

    // The chip area: the chips of the framework; Delete on one removes it.
    await page.locator('#a h5-chip').first().locator('[part="remove"]').focus();
    await page.keyboard.press('Delete');
    // The focus moves to the chip that takes its place.
    const follow = await page.locator('#a').evaluate((e) => (e.shadowRoot!.activeElement as HTMLElement | null)?.textContent?.trim());
    expect({ engine, follow }).toEqual({ engine, follow: 'Beta' });
    const form = await page.evaluate(() => [...new FormData(document.querySelector('form')!)].map(([k, v]) => `${k}=${v as string}`));
    expect({ engine, form }).toEqual({ engine, form: ['s=l', 'o=pear', 'm=apple', 'a=y'] });

    // The menu: ArrowDown opens it on the first item, ringed; the submenu item shows "▸", a checked
    // item "✓"; Enter reports the action.
    await page.evaluate(() => document.querySelector('#u')!.addEventListener('action', (e) => { (window as unknown as { got: string }).got = (e as CustomEvent<{ value: string }>).detail.value; }));
    await page.locator('#u button').focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    const menu = await page.locator('#u').evaluate((e) => {
      const root = e.shadowRoot!, items = [...root.querySelectorAll<HTMLElement>('[part="option"]')];
      return {
        high: items.every((i) => i.getBoundingClientRect().height >= 24),
        arrow: getComputedStyle(root.querySelector('[part="arrow"]')!, '::before').content,
        check: getComputedStyle(root.querySelector('[part="check"]')!, '::before').content,
        focus: items.map((i) => [i.matches(':focus'), getComputedStyle(i).outlineStyle]),
      };
    });
    expect({ engine, menu }).toEqual({ engine, menu: {
      high: true, arrow: '"▸"', check: '"✓"', focus: [[false, 'none'], [false, 'dashed'], [true, 'solid']],
    } });
    // The menu takes its name from its trigger, the submenu from its item.
    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page);
      const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { role?: { value: string }; name?: { value: string }; ignored?: boolean }[] };
      expect(nodes.filter((n) => !n.ignored && n.role?.value === 'menu').map((n) => n.name?.value).sort()).toEqual(['Edit', 'View']);
    }
    await page.keyboard.press('Escape');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    expect({ engine, action: await page.evaluate(() => (window as unknown as { got: string }).got) }).toEqual({ engine, action: 'cut' });

    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page);
      const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { role?: { value: string }; name?: { value: string }; ignored?: boolean }[] };
      const named = (role: string) => nodes.filter((n) => !n.ignored && n.role?.value === role).map((n) => n.name?.value).sort();
      expect({ combobox: named('combobox'), button: named('button') }).toEqual({
        combobox: ['Fruit', 'Fruits', 'Size', 'Tags'], button: ['Clear', 'Clear', 'Edit', 'Remove Beta'],
      });
    }
    await page.close();
  }
}, 120_000);
