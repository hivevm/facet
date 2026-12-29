/**
 * The button and the icon button on the design plugin in a real browser
 * (ARCH-framework-and-designs): drawn by the installed design in its sizes and with its default
 * variant, headless without a design with their keys, form and names, and the defaults of a design
 * installed later, which do not replace what the page set.
 */
import { expect, test } from 'bun:test';
import type { Page } from 'playwright-core';
import { DESIGNS, browser, engines, open, type Design } from './browser/page';
import button from '../components/actions/button/spec/design.json';
import buttonCompact from '../components/actions/button/spec/design.compact.json';
import buttonCarbon from '../components/actions/button/spec/design.carbon.json';
import iconButton from '../components/actions/icon-button/spec/design.json';
import iconButtonCompact from '../components/actions/icon-button/spec/design.compact.json';
import iconButtonCarbon from '../components/actions/icon-button/spec/design.carbon.json';
import badge from '../components/others/badge/spec/design.json';
import { headlessSize } from '../components/others/badge/frame';
import badgeCompact from '../components/others/badge/spec/design.compact.json';
import badgeCarbon from '../components/others/badge/spec/design.carbon.json';

const SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h18v18H3z"/></svg>';
/** The size a page gets without the attribute size: s in Material, the one size elsewhere. */
const SIZES: Record<Design, { button: { height: number; fontSize: number }; icon: { height: number; icon: number }; target: number | null; badge: { overlapX: number; overlapY: number } }> = {
  material: { button: button.sizes.s, icon: iconButton.sizes.s, target: iconButton.minTouchTarget, badge: badge.sizes.default },
  compact: { button: buttonCompact.sizes.default, icon: iconButtonCompact.sizes.default, target: null, badge: badgeCompact.sizes.default },
  carbon: { button: buttonCarbon.sizes.default, icon: iconButtonCarbon.sizes.default, target: null, badge: badgeCarbon.sizes.default },
};
/** The variant without the attribute: compact's button is outlined (DSGN-compact-for-workspaces). */
const VARIANT: Record<Design, string> = { material: 'filled', compact: 'outlined', carbon: 'filled' };
const BODY = `<h5-button id="b">Go</h5-button>
  <h5-icon-button id="i" aria-label="Close">${SVG}</h5-icon-button>
  <h5-icon-button id="with-badge" aria-label="Menu, 3 new"><h5-badge value="3">${SVG}</h5-badge></h5-icon-button>`;

/** What the browser computes of both buttons, and where the badge sits on the icon. */
const measure = (page: Page) => page.evaluate(() => {
  const root = (id: string) => document.querySelector(id)!.shadowRoot!;
  const inner = root('#b').querySelector('button')!, container = root('#i').querySelector<HTMLElement>('[part="container"]')!;
  const icon = root('#i').querySelector<HTMLElement>('[part="icon"]')!, target = root('#i').querySelector<HTMLElement>('[part="target"]')!;
  const host = document.querySelector('#with-badge h5-badge')!.getBoundingClientRect();
  const mark = document.querySelector('#with-badge h5-badge')!.shadowRoot!.querySelector('[part~="large"]')!.getBoundingClientRect();
  return {
    variant: (document.querySelector('#b') as Element & { variant: string }).variant,
    iconVariant: (document.querySelector('#i') as Element & { variant: string }).variant,
    reflected: document.querySelector('#b')!.getAttribute('variant'),
    button: { height: inner.getBoundingClientRect().height, fontSize: parseFloat(getComputedStyle(inner).fontSize) },
    icon: { height: container.getBoundingClientRect().height, icon: icon.getBoundingClientRect().width },
    target: getComputedStyle(target).display === 'none' ? null : target.getBoundingClientRect().height,
    badge: { overlapX: host.right - mark.left, overlapY: mark.bottom - host.top },
  };
});

// Verifies: ARCH-framework-and-designs, DSGN-designs-share-one-interface
test.skipIf(!browser)('the installed design draws the button and the icon button in its sizes and default variant, and the badge on the icon, in every design and browser', async () => {
  for (const engine of engines) for (const design of DESIGNS) {
    const page = await open(design, BODY, engine);
    const s = SIZES[design];
    expect({ design, engine, ...await measure(page) }).toEqual({
      design, engine, variant: VARIANT[design], iconVariant: 'standard', reflected: VARIANT[design],
      button: { height: s.button.height, fontSize: s.button.fontSize }, icon: { height: s.icon.height, icon: s.icon.icon },
      target: s.target, badge: { overlapX: s.badge.overlapX, overlapY: s.badge.overlapY },
    });
    await page.close();
  }
}, 120_000);

// Verifies: ARCH-framework-and-designs, ACC-wcag-in-the-framework
test.skipIf(!browser)('without a design the buttons render headless, in the system colors, with their parts, keys, form and names, in every browser', async () => {
  for (const engine of engines) {
    const page = await open('headless', `<form id="f"><h5-button id="b" type="submit">Send</h5-button>
      <h5-icon-button id="i" aria-label="Close">${SVG}</h5-icon-button><h5-icon-button id="t" toggle pressed aria-label="Bold">${SVG}</h5-icon-button>
      <h5-icon-button id="s" type="submit" aria-label="Save">${SVG}</h5-icon-button>
      <h5-icon-button id="with-badge" aria-label="Menu, 3 new"><h5-badge value="3">${SVG}</h5-badge></h5-icon-button></form>`, engine);
    await page.evaluate(() => { document.body.style.color = 'rgb(10, 20, 30)'; });
    const got = await page.evaluate(() => {
      const root = (id: string) => document.querySelector(id)!.shadowRoot!;
      const parts = (id: string) => [...root(id).querySelectorAll('[part]')].map((e) => e.getAttribute('part'));
      const inner = root('#b').querySelector('button')!, container = (id: string) => root(id).querySelector('[part="container"]')!;
      const probe = document.body.appendChild(document.createElement('button'));
      const system = { background: getComputedStyle(probe).backgroundColor, color: getComputedStyle(probe).color };
      probe.remove();
      return {
        parts: [parts('#b'), parts('#i')],
        button: { height: inner.getBoundingClientRect().height >= 24, background: getComputedStyle(inner).backgroundColor === system.background, color: getComputedStyle(inner).color === system.color },
        icon: { size: container('#i').getBoundingClientRect().height, color: getComputedStyle(container('#i')).color },
        on: getComputedStyle(container('#t')).backgroundColor,
        badge: ((host, mark) => ({ overlapX: host.right - mark.left, overlapY: mark.bottom - host.top }))(
          document.querySelector('#with-badge h5-badge')!.getBoundingClientRect(),
          document.querySelector('#with-badge h5-badge')!.shadowRoot!.querySelector('[part~="large"]')!.getBoundingClientRect()),
      };
    });
    const highlight = await page.evaluate(() => { const p = document.body.appendChild(document.createElement('div')); p.style.color = 'Highlight'; const c = getComputedStyle(p).color; p.remove(); return c; });
    expect({ engine, ...got }).toEqual({
      engine, parts: [['button', 'icon', 'label'], ['target', 'container', 'icon']],
      button: { height: true, background: true, color: true }, icon: { size: 40, color: 'rgb(10, 20, 30)' }, on: highlight,
      // The badge on the headless icon button, in the badge's headless sizes.
      badge: { overlapX: headlessSize.overlapX, overlapY: headlessSize.overlapY },
    });
    expect(await page.getByRole('button', { name: 'Send' }).count()).toBe(1);
    if (engine === 'chromium') {
      // The role of the icon button is in its ElementInternals, which only the browser's tree shows.
      const cdp = await page.context().newCDPSession(page);
      const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: { role?: { value: string }; name?: { value: string } }[] };
      expect(nodes.filter((n) => n.role?.value === 'button').map((n) => n.name?.value).sort()).toEqual(['Bold', 'Close', 'Menu, 3 new', 'Save', 'Send']);
    }
    // Keys and form: Enter and Space press the icon button, a submit button sends its form.
    await page.evaluate(() => {
      (window as unknown as { log: string[] }).log = [];
      const log = (window as unknown as { log: string[] }).log;
      document.querySelector('#i')!.addEventListener('click', () => log.push('click'));
      document.querySelector('#f')!.addEventListener('submit', (e) => { e.preventDefault(); log.push('submit'); });
    });
    await page.locator('#i').focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press(' ');
    await page.locator('#b').click();
    await page.locator('#s').focus();
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => (window as unknown as { log: string[] }).log)).toEqual(['click', 'click', 'submit', 'submit']);
    await page.close();
  }
}, 120_000);

// Verifies: ARCH-framework-and-designs, DSGN-designs-share-one-interface
test.skipIf(!browser)('the defaults of a design installed later replace those of the binding, but not what the page or a script set', async () => {
  const page = await open('headless', '<h5-button id="plain">A</h5-button><h5-button id="attribute" variant="text">B</h5-button><h5-button id="script">C</h5-button>');
  const got = await page.evaluate(async () => {
    type Button = Element & { variant: string; type: string; updateComplete: Promise<unknown> };
    const { install } = await import('/headless/facet.js' as string) as { install: (design: object) => void };
    const all = () => [...document.querySelectorAll<Button>('h5-button')];
    (document.querySelector('#script') as Button).variant = 'tonal';
    const before = all().map((e) => e.variant);
    // The binding has no default for type, so the entry cannot set it.
    install({ button: { styles: [], defaults: { variant: 'outlined', type: 'submit' } } });
    document.body.append(Object.assign(document.createElement('h5-button'), { id: 'late' }));
    await Promise.all(all().map((e) => e.updateComplete));
    return { before, after: all().map((e) => [e.variant, e.getAttribute('variant')]), types: all().map((e) => e.type) };
  });
  expect(got).toEqual({
    before: ['filled', 'text', 'tonal'],
    after: [['outlined', 'outlined'], ['text', 'text'], ['tonal', 'tonal'], ['outlined', 'outlined']], types: ['button', 'button', 'button', 'button'],
  });
  await page.close();
}, 60_000);
