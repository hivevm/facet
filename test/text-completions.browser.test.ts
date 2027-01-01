/**
 * The completions of the text field and the text area in a real browser
 * (CMP-text-completions-and-suggestion): the options of the page in a list under the field once one
 * types, the first one marked, the arrows moving the mark while the focus stays in the text, Enter,
 * Tab, and a press taking the option marked, Escape closing the list, and the roles and states a
 * screen reader reads.
 */
import { expect, test } from 'bun:test';
import type { Page } from 'playwright-core';
import { LOOKS, browser, engines, open, type Engine, type Look } from './browser/page';

const TAGS = ['h5-field-text', 'h5-area-text'] as const;
const OPTIONS = '<option value="/clear" disabled>/clear</option><option value="/compact">/compact</option><option value="/config">/config</option>';
const body = TAGS.map((tag, i) => `<${tag} id="c${i}" label="Prompt" completions>${OPTIONS}</${tag}>
  <${tag} id="n${i}" label="Prompt">${OPTIONS}</${tag}><button id="after${i}">After</button>`).join('\n');

/** The list and the input of a field. */
const state = (page: Page, id: string) => page.locator(`#${id}`).evaluate((host) => {
  const root = host.shadowRoot!, control = root.querySelector<HTMLInputElement>('.control')!, menu = root.querySelector<HTMLElement>('#menu');
  const marked = control.getAttribute('aria-activedescendant');
  return {
    open: !!menu?.matches(':popover-open'), marked: marked ? root.getElementById(marked)?.textContent : null,
    value: control.value, focused: root.activeElement === control,
  };
});

/** A page with the field, its completion events recorded, a cancel for those of id cancel. */
async function page(look: Look, engine?: Engine) {
  const p = await open(look, body, engine);
  await p.evaluate(() => {
    const w = window as unknown as { events: string[] };
    w.events = [];
    for (const type of ['completion', 'input']) document.addEventListener(type, (e) => {
      w.events.push(`${(e.target as Element).id} ${type}${type === 'completion' ? ` ${(e as CustomEvent<{ value: string }>).detail.value}` : ''}`);
      if (type === 'completion' && (e.target as Element).hasAttribute('data-cancel')) e.preventDefault();
    });
    // An Escape that reaches the page would close a dialog around the field.
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') w.events.push('escape'); });
  });
  return p;
}
const events = (p: Page) => p.evaluate(() => (window as unknown as { events: string[] }).events.splice(0));

// Verifies: CMP-text-completions-and-suggestion
test.skipIf(!browser)('with completions, the field shows its options in a list under it once one types, the first enabled one marked, without a check mark or the color of a selected option; on the focus alone, without the attribute, or once read-only, none, in every design and headless', async () => {
  const wrong: string[] = [];
  for (const look of LOOKS) {
    const p = await page(look);
    for (const i of TAGS.keys()) {
      const before = await state(p, `c${i}`);
      await p.locator(`#c${i}`).locator('.control').focus();
      const focused = await state(p, `c${i}`);
      await p.keyboard.type('/');
      const typed = await state(p, `c${i}`);
      const under = await p.locator(`#c${i}`).evaluate((host) => {
        const root = host.shadowRoot!, menu = root.querySelector('#menu')!.getBoundingClientRect(), field = root.querySelector('[part="field"]')!.getBoundingClientRect();
        return menu.top >= field.bottom && menu.left === field.left && menu.height > 0;
      });
      // Material draws a state layer there, the others a check mark, which a completion has not.
      const check = await p.locator(`#c${i}`).evaluate((host) => getComputedStyle(host.shadowRoot!.querySelector('[part="option"].active')!, '::after').visibility);
      // Nor, in Material, the color of a selected option: its state layer marks it, as the active
      // option, its background is that of the others. The other designs color the active option.
      const plain = await p.locator(`#c${i}`).evaluate((host) => {
        const [, marked, other] = [...host.shadowRoot!.querySelectorAll('[part="option"]')].map((o) => getComputedStyle(o));
        return marked!.backgroundColor === other!.backgroundColor && marked!.color === other!.color;
      });
      await p.locator(`#c${i}`).evaluate(async (host: HTMLElement & { readOnly: boolean; updateComplete: Promise<unknown> }) => {
        host.readOnly = true;
        await host.updateComplete;
      });
      const readOnly = await state(p, `c${i}`);
      await p.locator(`#c${i}`).evaluate((host: HTMLElement & { readOnly: boolean }) => { host.readOnly = false; });
      await p.locator(`#n${i}`).locator('.control').focus();
      await p.keyboard.type('/');
      const without = await state(p, `n${i}`);
      const got = { before: before.open, focused: focused.open, open: typed.open, marked: typed.marked, under, check: look === 'material' ? 'hidden' : check, plain: look !== 'material' || plain, readOnly: readOnly.open, left: (await state(p, `c${i}`)).open, without: without.open };
      const expected = { before: false, focused: false, open: true, marked: '/compact', under: true, check: 'hidden', plain: true, readOnly: false, left: false, without: false };
      if (JSON.stringify(got) !== JSON.stringify(expected)) wrong.push(`${look} ${TAGS[i]}: ${JSON.stringify(got)}`);
    }
    await p.close();
  }
  expect(wrong).toEqual([]);
}, 60_000);

// Verifies: CMP-text-completions-and-suggestion
test.skipIf(!browser)('the arrows move the mark with the focus in the text; Enter, Tab and a press take the option marked, fire completion, set the text and close the list; Escape closes it until a character is typed, in every engine', async () => {
  const wrong: string[] = [];
  for (const engine of engines) {
    const p = await page('headless', engine);
    for (const i of TAGS.keys()) {
      const control = p.locator(`#c${i}`).locator('.control');
      await control.focus();
      await p.keyboard.type('/');
      await p.keyboard.press('ArrowDown');
      const down = await state(p, `c${i}`);
      await p.keyboard.press('ArrowUp');
      await p.keyboard.press('Enter');
      const enter = await state(p, `c${i}`);
      const afterEnter = await events(p);
      await p.keyboard.type('x');
      const typed = await state(p, `c${i}`);
      await events(p);
      await p.keyboard.press('Escape');
      const escaped = await state(p, `c${i}`);
      const afterEscape = await events(p);
      await p.keyboard.type('y');
      await p.keyboard.press('ArrowDown');
      await p.keyboard.press('Tab');
      const tab = await state(p, `c${i}`);
      await events(p);
      await p.keyboard.type('z');
      await p.locator(`#c${i}`).locator('[part="option"]', { hasText: '/config' }).click();
      const press = await state(p, `c${i}`);
      const afterPress = await events(p);
      const got = {
        down: [down.marked, down.focused], enter: [enter.value, enter.open, enter.focused], afterEnter, typed: typed.open, escaped: escaped.open, afterEscape,
        tab: [tab.value, tab.focused], press: [press.value, press.open], afterPress,
      };
      const expected = {
        down: ['/config', true], enter: ['/compact', false, true], afterEnter: [`c${i} input`, `c${i} completion /compact`, `c${i} input`], typed: true, escaped: false, afterEscape: [],
        tab: ['/config', true], press: ['/config', false], afterPress: [`c${i} input`, `c${i} completion /config`, `c${i} input`],
      };
      if (JSON.stringify(got) !== JSON.stringify(expected)) wrong.push(`${engine} ${TAGS[i]}: ${JSON.stringify(got)}`);
    }
    await p.close();
  }
  expect(wrong).toEqual([]);
}, 60_000);

// Verifies: CMP-text-completions-and-suggestion
test.skipIf(!browser)('a canceled completion leaves the text as it was; a closed list leaves Enter to the field', async () => {
  const p = await page('material');
  const got: Record<string, unknown> = {};
  for (const i of TAGS.keys()) {
    await p.locator(`#c${i}`).evaluate((host) => host.setAttribute('data-cancel', ''));
    await p.locator(`#c${i}`).locator('.control').focus();
    await p.keyboard.type('/co');
    await p.keyboard.press('Enter');
    got[`canceled ${i}`] = [(await state(p, `c${i}`)).value, await events(p)];
    // Closed by the canceled completion: Enter is the field's, a new line in the text area.
    await p.keyboard.press('Enter');
    got[`enter ${i}`] = (await state(p, `c${i}`)).value;
    await events(p);
  }
  expect(got).toEqual({
    'canceled 0': ['/co', ['c0 input', 'c0 input', 'c0 input', 'c0 completion /compact']], 'enter 0': '/co',
    'canceled 1': ['/co', ['c1 input', 'c1 input', 'c1 input', 'c1 completion /compact']], 'enter 1': '/co\n',
  });
  await p.close();
}, 30_000);

// Verifies: CMP-text-completions-and-suggestion
test.skipIf(!browser)('the text field is a combobox, the text area a textbox, both with a list and the option marked, in Chromium', async () => {
  const p = await page('material');
  const aria = (id: string) => p.locator(`#${id}`).evaluate((host): Record<string, unknown> => {
    const root = host.shadowRoot!, control = root.querySelector('.control')!, menu = root.querySelector('#menu');
    return {
      ...Object.fromEntries(['role', 'aria-autocomplete', 'aria-expanded', 'aria-controls'].map((a) => [a, control.getAttribute(a)])),
      list: menu ? [menu.getAttribute('role'), menu.getAttribute('aria-label')] : null,
    };
  });
  const closed = [await aria('c0'), await aria('c1'), await aria('n0'), await aria('n1')];
  type Node = {
    ignored: boolean; backendDOMNodeId?: number; role?: { value: string }; name?: { value: string };
    properties?: { name: string; value: { value?: unknown; relatedNodes?: { backendDOMNodeId: number }[] } }[];
  };
  /** The role of the focused input, and the role and name of the option it points at. */
  const marked = async () => {
    const cdp = await p.context().newCDPSession(p);
    const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: Node[] };
    await cdp.detach();
    const focused = nodes.find((n) => n.role?.value !== 'RootWebArea' && n.properties?.some((q) => q.name === 'focused' && q.value.value === true));
    const to = focused?.properties?.find((q) => q.name === 'activedescendant')?.value.relatedNodes?.[0]?.backendDOMNodeId;
    const option = nodes.find((n) => to !== undefined && n.backendDOMNodeId === to);
    return [focused?.role?.value, option?.role?.value, option?.name?.value];
  };
  await p.locator('#c0').locator('.control').focus();
  await p.keyboard.type('/');
  await p.keyboard.press('ArrowDown');
  const open = await aria('c0');
  const field = await marked();
  await p.locator('#c1').locator('.control').focus();
  await p.keyboard.type('/');
  await p.keyboard.press('ArrowDown');
  const area = await marked();
  expect({ closed, open, field, area }).toEqual({
    closed: [
      { role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': 'menu', list: ['listbox', 'Prompt'] },
      { role: null, 'aria-autocomplete': 'list', 'aria-expanded': null, 'aria-controls': 'menu', list: ['listbox', 'Prompt'] },
      { role: null, 'aria-autocomplete': null, 'aria-expanded': null, 'aria-controls': null, list: null },
      { role: null, 'aria-autocomplete': null, 'aria-expanded': null, 'aria-controls': null, list: null },
    ],
    open: { role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'true', 'aria-controls': 'menu', list: ['listbox', 'Prompt'] },
    field: ['combobox', 'option', '/config'], area: ['textbox', 'option', '/config'],
  });
  await p.close();
}, 30_000);

// Verifies: CMP-text-completions-and-suggestion
test.skipIf(!browser)('Enter that takes a completion does not send the form; Enter with the list closed sends it, in every engine', async () => {
  const wrong: string[] = [];
  for (const engine of engines) {
    const p = await open('headless', `<form id="f"><h5-field-text id="q" name="q" label="Prompt" completions>${OPTIONS}</h5-field-text></form>`, engine);
    await p.evaluate(() => {
      const w = window as unknown as { sent: string[] };
      w.sent = [];
      document.querySelector('#f')!.addEventListener('submit', (e) => {
        e.preventDefault();
        w.sent.push(String(new FormData(e.target as HTMLFormElement).get('q')));
      });
    });
    const sent = () => p.evaluate(() => (window as unknown as { sent: string[] }).sent.splice(0));
    const pause = () => p.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 50))));
    await p.locator('#q').locator('.control').focus();
    await p.keyboard.type('/');
    await p.keyboard.press('Enter');
    await pause();
    const { open: listOpen, value } = await state(p, 'q');
    const taken = { open: listOpen, value, sent: await sent() };
    await p.keyboard.press('Enter');
    await pause();
    const got = { taken, sent: await sent() };
    const expected = { taken: { open: false, value: '/compact', sent: [] }, sent: ['/compact'] };
    if (JSON.stringify(got) !== JSON.stringify(expected)) wrong.push(`${engine}: ${JSON.stringify(got)}`);
    await p.close();
  }
  expect(wrong).toEqual([]);
}, 60_000);
