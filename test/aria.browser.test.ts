/**
 * Name and description from the page in a real browser (ACC-names-from-page): aria-label,
 * aria-labelledby, aria-describedby and aria-description on an element reach the control in its
 * shadow root, as the browser reports it to screen readers.
 */
import { expect, test } from 'bun:test';
import type { Page } from 'playwright-core';
import { LOOKS, browser, browsers, open } from './browser/page';

const OPTION = '<option value="a">A</option>';
/**
 * Each component, its content, and the control with its role, as the browser reports it. Its name
 * may add to the name from the page.
 */
const COMPONENTS: [tag: string, content: string, role: string, suffix?: string][] = [
  ['h5-field-text', '', 'textbox'], ['h5-area-text', '', 'textbox'], ['h5-field-number', '', 'spinbutton'], ['h5-field-date', '', 'textbox'],
  ['h5-field-time', '', 'textbox'], ['h5-field-color', '', 'textbox'], ['h5-field-date-range', '', 'textbox', ' Start date'],
  ['h5-field-file', '', 'button', ' Choose file'], ['h5-select', OPTION, 'combobox'], ['h5-field-option', OPTION, 'combobox'], ['h5-area-chip', OPTION, 'combobox'],
  ['h5-area-checkbox', OPTION, 'group'], ['h5-area-radio', OPTION, 'radiogroup'], ['h5-area-file', '', 'group'], ['h5-slider', '', 'slider'],
  ['h5-range-slider', '', 'group'], ['h5-segmented-button', OPTION, 'radiogroup'], ['h5-tabs', OPTION, 'tablist'], ['h5-button', 'Go', 'button'],
  ['h5-icon-button', 'x', 'button'], ['h5-breadcrumbs', OPTION + OPTION, 'navigation'], ['h5-entry-list', '<h5-entry>x</h5-entry>', 'list'], ['h5-checkbox', '', 'checkbox'], ['h5-switch', '', 'switch'], ['h5-list', OPTION, 'listbox'], ['h5-tree', '', 'tree'],
];

/**
 * The nodes of the accessibility tree that are not text or a generic container, such as the element
 * itself.
 */
async function controls(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { ignored: boolean; role?: { value: string }; name?: { value: string }; description?: { value: string } }[] };
  await cdp.detach();
  return nodes.filter((n) => !n.ignored && !['StaticText', 'InlineTextBox', 'generic', 'none'].includes(n.role?.value ?? 'none'))
    .map((n) => ({ role: n.role!.value, name: n.name?.value ?? '', description: n.description?.value ?? '' }));
}
const settle = (page: Page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve))));

// Verifies: ACC-names-from-page
test.skipIf(!browser)('aria-labelledby and aria-describedby of the page name and describe the control, in every design and headless', async () => {
  const body = COMPONENTS.map(([tag, content], i) => `<span id="n${i}">Name${i}</span><span id="d${i}">Hint${i}</span>
    <${tag} aria-labelledby="n${i}" aria-describedby="d${i}">${content}</${tag}>`).join('\n');
  for (const design of LOOKS) {
    const page = await open(design, body), found = await controls(page);
    for (const [i, [tag, , role, suffix = '']] of COMPONENTS.entries())
      expect({ tag, found: found.find((n) => n.name.startsWith(`Name${i} `) || n.name === `Name${i}`) }).toEqual({ tag, found: { role, name: `Name${i}${suffix}`, description: `Hint${i}` } });
    await page.close();
  }
}, 60_000);

// Verifies: ACC-names-from-page
test.skipIf(!browser)('a disabled segmented button is described by the reason from the page, in every design and headless (item 6 of issue #30)', async () => {
  for (const design of LOOKS) {
    const page = await open(design, `<h5-segmented-button label="Size" value="m" disabled aria-describedby="why">
      <option value="s">S</option><option value="m">M</option></h5-segmented-button><p id="why">The size is fixed.</p>`);
    const group = (await controls(page)).find((n) => n.role === 'radiogroup');
    expect({ design, group }).toEqual({ design, group: { role: 'radiogroup', name: 'Size', description: 'The size is fixed.' } });
    await page.close();
  }
}, 60_000);

test.skipIf(!browser)('aria-label and aria-description name and describe the control', async () => {
  const body = COMPONENTS.map(([tag, content], i) => `<${tag} aria-label="Name${i}" aria-description="Hint${i}">${content}</${tag}>`).join('\n');
  const page = await open('compact', body), found = await controls(page);
  for (const [i, [tag, , role, suffix = '']] of COMPONENTS.entries())
    expect({ tag, found: found.find((n) => n.name.startsWith(`Name${i} `) || n.name === `Name${i}`) }).toEqual({ tag, found: { role, name: `Name${i}${suffix}`, description: `Hint${i}` } });
  await page.close();
}, 60_000);

test.skipIf(!browser)('a visible label stays the name, the description from the page comes after the supporting text', async () => {
  const page = await open('material', `<p id="hint">Hint</p>
    <h5-field-text label="Name" supporting="Support" aria-label="Other" aria-describedby="hint"></h5-field-text>
    <h5-select label="Fruit" supporting="Support" aria-label="Other" aria-describedby="hint">${OPTION}</h5-select>
    <h5-area-radio label="Size" supporting="Support" aria-label="Other" aria-describedby="hint">${OPTION}</h5-area-radio>`);
  const found = await controls(page);
  expect(found.filter((n) => n.description.includes('Hint')).sort((a, b) => a.name.localeCompare(b.name))).toEqual([
    { role: 'combobox', name: 'Fruit', description: 'Support Hint' },
    { role: 'textbox', name: 'Name', description: 'Support Hint' },
    { role: 'radiogroup', name: 'Size', description: 'Support Hint' },
  ]);
  await page.close();
}, 60_000);

test.skipIf(!browser)('changes follow: of the attributes, of the label, and an element of the page added later', async () => {
  const page = await open('carbon', `<h5-field-text id="a"></h5-field-text><h5-select id="b" aria-labelledby="later">${OPTION}</h5-select>`);
  const name = async (role: string) => (await controls(page)).find((n) => n.role === role)?.name;
  expect(await name('textbox')).toBe('');
  await page.evaluate(() => document.querySelector('#a')!.setAttribute('aria-label', 'First'));
  await settle(page);
  expect(await name('textbox')).toBe('First');
  await page.evaluate(() => document.querySelector('#a')!.setAttribute('aria-label', 'Second'));
  await settle(page);
  expect(await name('textbox')).toBe('Second');
  await page.evaluate(() => { (document.querySelector('#a') as HTMLElement & { label: string }).label = 'Label'; });
  await settle(page);
  expect(await name('textbox')).toBe('Label');
  await page.evaluate(() => { const a = document.querySelector('#a') as HTMLElement & { label: string }; a.label = ''; a.removeAttribute('aria-label'); });
  await settle(page);
  expect(await name('textbox')).toBe('');
  expect(await name('combobox')).toBe('');
  await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', '<span id="later">Later</span>'));
  await settle(page);
  expect(await name('combobox')).toBe('Later');
  await page.close();
}, 60_000);

test.skipIf(!browser)('a popup that is closed takes the name too: the menu and the list of a select', async () => {
  const page = await open('compact', `<span id="n">Actions</span><h5-menu aria-labelledby="n"><option>Copy</option></h5-menu>
    <h5-select aria-label="Fruit">${OPTION}</h5-select>`);
  const names = await page.evaluate(() => [['h5-menu', '[part="menu"]'], ['h5-select', '#menu']].map(([tag, part]) =>
    [...(document.querySelector(tag)!.shadowRoot!.querySelector(part)!.ariaLabelledByElements ?? [])].map((e) => e.textContent).join(' ')));
  expect(names).toEqual(['Actions', 'Fruit']);
  await page.close();
}, 60_000);

test.skipIf(!browser)('open, the menu and the list of a select have the name from the page in the accessibility tree, in every design and headless', async () => {
  for (const design of LOOKS) {
    const page = await open(design, `<span id="n">Order actions</span><h5-menu aria-labelledby="n"><h5-button slot="trigger">Actions</h5-button>
      <option>Copy</option></h5-menu><span id="f">Fruit</span><h5-select aria-labelledby="f">${OPTION}</h5-select>`);
    await page.locator('h5-menu h5-button').focus();
    await page.keyboard.press('Enter');
    await settle(page);
    const menu = (await controls(page)).find((n) => n.role === 'menu');
    await page.keyboard.press('Escape');
    await page.locator('h5-select [part="control"]').focus();
    await page.keyboard.press('Alt+ArrowDown');
    await settle(page);
    const list = (await controls(page)).find((n) => n.role === 'listbox');
    expect({ design, menu: menu?.name, list: list?.name }).toEqual({ design, menu: 'Order actions', list: 'Fruit' });
    await page.close();
  }
}, 60_000);

const SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h8v8H3z"/></svg>';
const SEGMENTS = `<button id="before">before</button><h5-segmented-button label="View" value="grid">
  <option value="list">${SVG}List</option><option value="grid" label="Grid">${SVG}</option></h5-segmented-button>`;

// Verifies: CMP-segment-icons
test.skipIf(!browser)('a segment with an icon alone is named by the label of its option once, its tooltip is not announced, in every design (CMP-segment-icons and ARCH-views-render-into-host)', async () => {
  for (const design of LOOKS) {
    const page = await open(design, SEGMENTS);
    await page.focus('#before');
    await page.keyboard.press('Tab');
    const radios = (await controls(page)).filter((n) => n.role === 'radio' || n.role === 'tooltip').map((n) => [n.role, n.name, n.description]);
    const segments = await page.evaluate(() => [...document.querySelector('h5-segmented-button')!.shadowRoot!.querySelectorAll('button')]
      .map((b) => ({ title: b.title, tooltip: b.dataset.tooltip ?? null, icon: !!b.querySelector('[part="icon"] svg'), label: b.querySelector('[part="label"]')?.textContent ?? null })));
    expect({ design, radios, segments }).toEqual({ design, radios: [['radio', 'List', ''], ['radio', 'Grid', '']], segments: [
      { title: '', tooltip: null, icon: true, label: 'List' }, { title: '', tooltip: 'Grid', icon: true, label: null }] });
    await page.close();
  }
}, 60_000);

/** The text of the tooltip of the segments while it is open. */
const tooltip = (page: Page) => page.evaluate(() => {
  const tip = document.querySelector('h5-segmented-button')!.shadowRoot!.querySelector('#tooltip') as HTMLElement | null;
  return tip?.matches(':popover-open') ? tip.textContent!.trim() : null;
});

for (const engine of ['chromium', 'firefox', 'webkit'] as const) {
  // Verifies: ARCH-views-render-into-host
  test.skipIf(!browsers[engine])(`${engine}: the tooltip of a segment with an icon alone shows on focus and on pointing, Escape closes it, in every design (ARCH-views-render-into-host)`, async () => {
    for (const design of LOOKS) {
      const page = await open(design, SEGMENTS, engine);
      await page.focus('#before');
      await page.keyboard.press('Tab');
      expect({ design, focus: await tooltip(page) }).toEqual({ design, focus: 'Grid' });
      await page.keyboard.press('Escape');
      expect({ design, escape: await tooltip(page) }).toEqual({ design, escape: null });
      await page.keyboard.press('ArrowLeft');
      expect({ design, label: await tooltip(page) }).toEqual({ design, label: null });
      await page.mouse.click(1, 1);
      await page.locator('h5-segmented-button button').nth(1).hover();
      await page.waitForTimeout(800);
      expect({ design, pointing: await tooltip(page) }).toEqual({ design, pointing: 'Grid' });
      await page.mouse.move(1, 1);
      await page.waitForTimeout(300);
      expect({ design, left: await tooltip(page) }).toEqual({ design, left: null });
      await page.close();
    }
  }, 60_000);

  // Verifies: ARCH-views-render-into-host
  test.skipIf(!browsers[engine])(`${engine}: the buttons with an icon alone in fields and chips show their name as a tooltip on focus, not while their popup is open (ARCH-views-render-into-host)`, async () => {
    for (const design of LOOKS) {
      const page = await open(design, `<button id="before">before</button><h5-field-text id="t" label="Name" value="Ada"></h5-field-text>
        <h5-field-date id="d" label="Date"></h5-field-date><h5-chip id="c" removable>Apple</h5-chip>`, engine);
      const tip = (id: string) => page.evaluate((id) => {
        const box = document.getElementById(id)!.shadowRoot!.querySelector('#tooltip') as HTMLElement | null;
        return box?.matches(':popover-open') ? box.textContent : null;
      }, id);
      const seen: (string | null)[] = [];
      await page.focus('#before');
      // The input of the text field, its clear button, the input of the date field, its button, the
      // button that removes the chip.
      for (const id of ['t', 't', 'd', 'd', 'c']) { await page.keyboard.press('Tab'); seen.push(await tip(id)); }
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Enter');
      seen.push(await tip('d'));
      expect({ design, seen }).toEqual({ design, seen: [null, 'Clear', null, 'Choose date', 'Remove Apple', null] });
      await page.close();
    }
  }, 60_000);
}

/**
 * The components whose control is in their shadow root: checkbox, switch and icon button are the
 * control themselves.
 */
const INNER = COMPONENTS.filter(([tag]) => !['h5-checkbox', 'h5-switch', 'h5-icon-button', 'h5-entry-list'].includes(tag));

for (const engine of ['firefox', 'webkit'] as const) {
  test.skipIf(!browsers[engine])(`${engine}: the elements of the page reach the control by element reflection, in every design and headless`, async () => {
    const body = INNER.map(([tag, content], i) => `<span id="n${i}">Name${i}</span><span id="d${i}">Hint${i}</span>
      <${tag} aria-labelledby="n${i}" aria-describedby="d${i}">${content}</${tag}><${tag} aria-label="Label${i}" aria-description="Text${i}">${content}</${tag}>`).join('\n');
    for (const design of LOOKS) {
      const page = await open(design, body, engine);
      // For each element: the texts of the elements that name and describe the first control that
      // has them.
      const found = await page.evaluate((tags) => tags.map((tag) => [...document.querySelectorAll(tag)].map((host) => {
        const control = [...host.shadowRoot!.querySelectorAll<HTMLElement>('*')].find((e) => e.ariaLabelledByElements?.length);
        const texts = (list?: readonly Element[] | null) => [...(list ?? [])].map((e) => e.textContent!.trim());
        return control ? [texts(control.ariaLabelledByElements)[0], texts(control.ariaDescribedByElements).at(-1)] : null;
      })), INNER.map(([tag]) => tag));
      expect({ engine, design, found }).toEqual({ engine, design, found: INNER.map((_, i) => [[`Name${i}`, `Hint${i}`], [`Label${i}`, `Text${i}`]]) });
      await page.close();
    }
  }, 60_000);
}
