/**
 * The layouts in a real browser: the anchor and the column layout in an element of the page, in a
 * dialog and in a tab (CMP-layout-by-attribute, CMP-anchor-layout-with-size,
 * CMP-column-layout-by-attribute), in every engine.
 */
import { expect, test } from 'bun:test';
import { chromium, type Page } from 'playwright-core';
import { LOOKS, engines, open } from './browser/page';

const IMAGE = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2240%22 height=%2220%22/%3E';
/** In an area of 400 × 300 px: its place as left, top, width and height. */
const ITEMS: [id: string, markup: string, place: string][] = [
  ['none', '<div></div>', '0 0 400 300'],
  ['fill', '<div anchor="fill"></div>', '0 0 400 300'],
  ['corner', '<div anchor="top right"><i></i></div>', '350 0 50 20'],
  ['apart', '<div anchor="top:16 right:16"><i></i></div>', '334 16 50 20'],
  ['own', '<div top="16" right="16"><i></i></div>', '334 16 50 20'],
  ['bar', '<div anchor="left right bottom"><i></i></div>', '0 280 400 20'],
  ['below', '<div anchor="fill" top="56"></div>', '0 56 400 244'],
  ['start', '<div anchor="bottom:10%"><i></i></div>', '0 250 50 20'],
  ['calculated', '<div anchor="left:10%+5px right:calc((100% - 20px) / 4) top:10%"><i></i></div>', '45 30 260 20'],
  ['calculated-own', '<div left="10% + 5" top="2 * (10px + 1%)" anchor="bottom"><i></i></div>', '45 26 50 274'],
  ['vertical', '<div anchor="bottom" style="writing-mode: vertical-rl"><i></i></div>', '0 280 50 20'],
  ['top', '<div anchor="right:2em" style="font-size: 10px"><i></i></div>', '330 0 50 20'],
  ['beyond', '<div anchor="top:-10 left:-5"><i></i></div>', '-5 -10 50 20'],
  ['wide', '<div anchor="fill" class="wide"></div>', '0 0 70 300'],
  ['padded', '<div anchor="left:10 right:10 top:0" style="padding: 5px; border: 1px solid"><i></i></div>', '10 0 380 32'],
  ['spaced', '<p anchor="top left"><i></i></p>', '0 0 50 20'],
  ['image', `<img alt="" src="${IMAGE}" anchor="left:10 right:10 top:0">`, '10 0 380 190'],
  ['image-own', `<img alt="" src="${IMAGE}" anchor="bottom right">`, '360 280 40 20'],
  ...['button', 'textarea', 'select', 'iframe'].map((tag): [string, string, string] => [tag, `<${tag} anchor="fill" left="40"></${tag}>`, '40 0 360 300']),
  ['input', '<input anchor="left:5 right:5 top bottom:200">', '5 0 390 100'],
  ['sized', '<div anchor="right:10 bottom" width="25%+5" height="40"><i></i></div>', '285 260 105 40'],
  ['strip', '<div width="200"></div>', '0 0 200 300'],
  ['image-sized', `<img alt="" src="${IMAGE}" anchor="top left" width="80" height="30">`, '0 0 80 30'],
  ['field', '<h5-button anchor="left right top:0" id="field">Save</h5-button>', ''],
  ['nested', '<div layout="anchor" anchor="fill" bottom="100"><b></b></div>', '0 0 400 200'],
];
const STYLE = '<style>body { margin: 0 } i { display: block; width: 50px; height: 20px } .wide { width: 70px } [data-id="field"] { font: 16px/20px sans-serif } .area { width: 400px; height: 300px }</style>';
const marked = ITEMS.map(([id, markup]) => markup.replace(/^<([\w-]+)/, `<$1 data-id="${id}"`)).join('\n');

/** The places of the items below the selector, relative to the area that holds them. */
const places = (page: Page, host: string, part = '') => page.evaluate(([host, part]) => {
  const element = document.querySelector(host!)!, area = (part ? element.shadowRoot!.querySelector(part)! : element).getBoundingClientRect();
  return Object.fromEntries([...element.querySelectorAll('[data-id]')].map((e) => {
    const r = e.getBoundingClientRect();
    return [(e as HTMLElement).dataset.id!, [r.left - area.left, r.top - area.top, r.width, r.height].map((n) => Math.round(n) || 0).join(' ')];
  }));
}, [host, part]);
const expected = Object.fromEntries(ITEMS.filter(([, , place]) => place).map(([id, , place]) => [id, place]));
/** Without the button of Facet, whose height is the design's. */
const known = (all: Record<string, string>) => Object.fromEntries(Object.entries(all).filter(([id]) => id in expected));

for (const engine of ['chromium', 'firefox', 'webkit'] as const) {
  const has = engines.includes(engine);

  // Verifies: CMP-layout-by-attribute, CMP-anchor-layout-with-size, G-9
  test.skipIf(!has)(`${engine}: the element, a dialog and a tab place the same items the same way, in every design and without one`, async () => {
    for (const look of LOOKS) {
      const page = await open(look, `${STYLE}<style>
        #dialog::part(container) { box-sizing: content-box; width: 400px; max-width: none; height: 400px } #dialog::part(content) { flex: none; height: 300px }
        #tabs { width: 400px } #tabs::part(panel) { height: 300px }</style>
        <section class="area" layout="anchor">${marked}</section>
        <h5-tabs id="tabs" layout="anchor"><option value="a">A</option><option value="b">B</option><div slot="b">Other</div>
          ${ITEMS.map(([id, markup]) => markup.replace(/^<([\w-]+)/, `<$1 slot="a" data-id="${id}"`)).join('\n')}</h5-tabs>
        <h5-dialog id="dialog" headline="Place" layout="anchor">${marked}<button slot="actions" value="ok" top="3">OK</button></h5-dialog>`, engine);
      const element = await places(page, '.area');
      expect({ look, element: known(element) }).toEqual({ look, element: expected });
      expect({ look, field: element.field }).toEqual({ look, field: expect.stringMatching(/^0 0 400 [1-9]/) });
      expect({ look, tab: await places(page, '#tabs', '#panel-0') }).toEqual({ look, tab: element });
      await page.evaluate(() => (document.querySelector('#dialog') as HTMLElement & { show(): void }).show());
      await page.waitForTimeout(250);
      expect({ look, dialog: await places(page, '#dialog', '[part="content"]') }).toEqual({ look, dialog: element });
      // The actions of the dialog are not in its area.
      expect({ look, action: await page.locator('#dialog > button[slot]').evaluate((e) => getComputedStyle(e).position) }).toEqual({ look, action: 'static' });
      await page.close();
    }
  }, 120_000);

  // Verifies: CMP-layout-by-attribute
  test.skipIf(!has)(`${engine}: a container without a layout, or with an unknown one, arranges nothing; the page gives the whole dialog or tabs a size`, async () => {
    for (const [look, forcedColors] of [...LOOKS.map((l) => [l, 'none'] as const), ['compact', 'active'] as const]) {
      const page = await open(look, `<h5-dialog id="plain" headline="A"><p id="p">Text</p></h5-dialog><h5-dialog id="unknown" headline="A" layout="later"><p id="q">Text</p></h5-dialog>
        <h5-tabs id="tabs" layout="anchor" style="height: 300px"><option value="a">A</option><div slot="a" id="t"></div></h5-tabs>
        <h5-dialog id="sized" headline="Map" layout="anchor"><div id="m"></div></h5-dialog><style>#sized::part(container) { width: 400px; height: 300px }</style>`, engine);
      // In forced colors, the tabs have a line below them in every design.
      await page.emulateMedia({ forcedColors });
      const seen = await page.evaluate(async () => {
        const style = (id: string) => { const s = getComputedStyle(document.getElementById(id)!); return [s.position, s.boxSizing, s.isolation].join(' '); };
        const box = (e: Element) => e.getBoundingClientRect();
        const before = [style('p'), style('q')];
        // A layout taken away again leaves the content as it was.
        const plain = document.querySelector('#plain') as HTMLElement & { layout: string; updateComplete: Promise<unknown> };
        plain.layout = 'anchor'; await plain.updateComplete;
        const arranged = style('p');
        plain.layout = ''; await plain.updateComplete;
        const after = [style('p'), plain.shadowRoot!.querySelector('[part="content"]')!.hasAttribute('class')];
        const sized = document.querySelector('#sized') as HTMLElement & { show(): void };
        sized.show();
        await new Promise((r) => setTimeout(r, 250));
        const tabs = document.querySelector('#tabs')!, dialog = sized.shadowRoot!.querySelector('dialog')!, padding = parseFloat(getComputedStyle(dialog).paddingBottom);
        const border = parseFloat(getComputedStyle(dialog).borderBottomWidth);
        return { before, arranged, after,
          tabs: Math.round(box(tabs).bottom - box(document.querySelector('#t')!).bottom),
          dialog: Math.round(box(dialog).bottom - padding - border - box(document.querySelector('#m')!).bottom),
          side: Math.round(box(document.querySelector('#m')!).left - box(sized.shadowRoot!.querySelector('[part="headline"]')!).left),
          high: box(document.querySelector('#m')!).height > 100 };
      });
      expect({ look, seen }).toEqual({ look, seen: {
        before: ['static content-box auto', 'static content-box auto'], arranged: 'absolute border-box isolate', after: ['static content-box auto', false],
        tabs: 0, dialog: 0, side: 0, high: true,
      } });
      await page.close();
    }
  }, 120_000);

  // Verifies: CMP-layout-by-attribute
  test.skipIf(!has)(`${engine}: a layout writes nothing to a child and keeps the order of the keyboard, and follows a child that is added, moved or removed`, async () => {
    const markup = '<button id="c" anchor="bottom right">C</button><button id="a" anchor="top left" style="color: red" class="own">A</button><button id="b" anchor="bottom left">B</button>';
    const page = await open('headless', `${STYLE}<div class="around"><div class="area" layout="anchor" id="l">${markup}</div></div>`, engine);
    expect(await page.locator('#l').evaluate((e) => [e.innerHTML, e.getAttribute('style'), e.className])).toEqual([markup, null, 'area']);
    const order = [];
    await page.locator('#c').focus();
    for (let i = 0; i < 3; i++) {
      order.push(await page.evaluate(() => document.activeElement!.id));
      // WebKit reaches buttons with Alt+Tab, as Safari does.
      await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab');
    }
    expect(order).toEqual(['c', 'a', 'b']);
    const moved = await page.evaluate(async () => {
      const layout = document.querySelector('#l')!, frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const place = (e: Element) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(' '); };
      const added = Object.assign(document.createElement('div'), { id: 'n' });
      added.setAttribute('anchor', 'fill'); added.setAttribute('left', '100');
      layout.append(added); await frame();
      const seen = [place(added)];
      added.setAttribute('left', '150'); await frame(); seen.push(place(added));
      added.removeAttribute('left'); added.setAttribute('anchor', 'left:5 right:5 top:5 bottom:5'); await frame(); seen.push(place(added));
      // Changed while the layout is not in the page.
      const around = layout.parentElement!;
      layout.remove(); added.setAttribute('anchor', 'top:7 left:7 right bottom'); around.append(layout); await frame(); seen.push(place(added));
      added.remove(); await frame(); added.setAttribute('anchor', 'top:9'); layout.append(added); added.style.width = '10px'; await frame(); seen.push(place(added));
      return seen;
    });
    expect(moved).toEqual(['100 0 300 300', '150 0 250 300', '5 5 390 290', '7 7 393 293', '0 9 10 0']);
    await page.close();
  }, 60_000);

  // Verifies: ACC-wcag-in-the-framework
  test.skipIf(!has)(`${engine}: the focus ring of a tab panel stays visible above an item that fills it, in every design and without one`, async () => {
    for (const look of LOOKS) {
      const page = await open(look, '<h5-tabs id="t" layout="anchor" label="T" style="display: block; width: 300px; height: 200px"><option value="a">A</option><div slot="a" style="background: rgb(1, 2, 3)"></div></h5-tabs>', engine);
      const panel = page.locator('#t [part="panel"]'), plain = await panel.screenshot();
      await page.locator('#t button').focus();
      await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab');
      expect({ look, focused: await panel.evaluate((e) => e.matches(':focus-visible')) }).toEqual({ look, focused: true });
      // The pixels of the panel that are no longer those of the item, on each of its four sides.
      const ring = await page.evaluate(async ([a, b]) => {
        const pixels = async (src: string) => {
          const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${src}`)).blob());
          const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
          context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, image.width, image.height);
        };
        const before = await pixels(a!), after = await pixels(b!), { width, height } = before;
        const changed = (x: number, y: number) => [0, 1, 2].some((i) => before.data[(y * width + x) * 4 + i] !== after.data[(y * width + x) * 4 + i]);
        const near = [2, 1, 0];
        return { top: near.some((n) => changed(width >> 1, n)), bottom: near.some((n) => changed(width >> 1, height - 1 - n)), left: near.some((n) => changed(n, height >> 1)), right: near.some((n) => changed(width - 1 - n, height >> 1)) };
      }, [plain.toString('base64'), (await panel.screenshot()).toString('base64')]);
      expect({ look, ring }).toEqual({ look, ring: { top: true, bottom: true, left: true, right: true } });
      await page.close();
    }
  }, 60_000);

  // Verifies: CMP-layout-by-attribute
  test.skipIf(!has)(`${engine}: a layout stays when a design is installed after it rendered`, async () => {
    const page = await open('headless', `${STYLE}<h5-dialog id="d" headline="D" layout="anchor"><div id="i" anchor="top:10 left:10 right:10 bottom:10"></div></h5-dialog><style>#d::part(content) { flex: none; width: 400px; height: 300px }</style>`, engine);
    const place = await page.evaluate(async () => {
      const { install } = await import('/headless/facet.js' as string) as { install: (design: object) => void };
      const sheet = new CSSStyleSheet();
      sheet.replaceSync('[part="content"] { padding: 9px }');
      const dialog = document.querySelector('#d') as HTMLElement & { show(): void };
      dialog.show();
      install({ dialog: { styles: [sheet] } });
      await new Promise((r) => setTimeout(r, 50));
      const r = document.querySelector('#i')!.getBoundingClientRect(), a = dialog.shadowRoot!.querySelector('[part="content"]')!.getBoundingClientRect();
      return [r.left - a.left, r.top - a.top, r.width, r.height].map(Math.round).join(' ');
    });
    expect(place).toBe('10 10 380 280');
    await page.close();
  }, 60_000);

  // Verifies: CMP-anchor-layout-with-size
  test.skipIf(!has)(`${engine}: left and right stay the sides of the screen from right to left, and an item tied to neither stands where its text begins`, async () => {
    const page = await open('headless', `${STYLE}<div class="area" dir="rtl" style="position: absolute; left: 0" layout="anchor">
      <div data-id="left" anchor="left:10"><i></i></div><div data-id="right" anchor="right:10"><i></i></div><div data-id="start" anchor="top"><i></i></div><div data-id="sized" width="60" height="5"></div></div>`, engine);
    expect(await places(page, '.area')).toEqual({ left: '10 0 50 20', right: '340 0 50 20', start: '350 0 50 20', sized: '0 0 60 5' });
    await page.close();
  }, 60_000);

  // Verifies: CMP-anchor-layout-with-size
  test.skipIf(!has)(`${engine}: the anchor layout does not scroll, cuts off what lies beyond, and a later item lies above an earlier one`, async () => {
    const page = await open('headless', `${STYLE}<div class="area" layout="anchor" id="l">
      <div id="under" anchor="fill"><b style="position: absolute; z-index: 5; inset: 0">x</b></div><div id="over" anchor="top:10 left:10"><i></i></div>
      <button id="out" anchor="left:10 top:600">Out</button></div><div id="auto" layout="anchor"><div>Text</div></div>`, engine);
    const seen = await page.evaluate(() => {
      const area = document.querySelector('#l')!, { width, height } = area.getBoundingClientRect();
      (document.querySelector('#out') as HTMLElement).focus();
      area.scrollTop = 50;
      return { size: [width, height], scrolled: area.scrollTop, above: document.elementFromPoint(20, 20)!.closest('#over, #under')!.id,
        out: document.elementFromPoint(20, 610)?.id === 'out', none: document.querySelector('#auto')!.getBoundingClientRect().height };
    });
    expect(seen).toEqual({ size: [400, 300], scrolled: 0, above: 'over', out: false, none: 0 });
    await page.close();
  }, 60_000);
}

for (const engine of ['chromium', 'firefox', 'webkit'] as const) {
  const has = engines.includes(engine);

  // Verifies: CMP-layout-by-attribute
  test.skipIf(!has)(`${engine}: a layout has no effect until it is imported, and then also on what is already there and comes later`, async () => {
    const page = await open('headless', '', engine), origin = await page.evaluate(() => location.origin);
    await page.route(`${origin}/late.html`, (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><script type="module" src="/headless/layout-column.js"></script>${STYLE}
      <main class="area" layout="anchor" id="l"><div id="a" anchor="right bottom"><i></i></div></main>` }));
    await page.goto(`${origin}/late.html`);
    const place = () => page.evaluate(() => { const r = document.querySelector('#a')!.getBoundingClientRect(); return [r.left, r.top, r.width].join(' '); });
    expect(await place()).toBe('0 0 400');
    await page.evaluate(() => import('/headless/layout-anchor.js' as string));
    expect(await place()).toBe('350 280 50');
    const later = await page.evaluate(async () => {
      const a = document.querySelector('#a')!, l = document.querySelector('#l')!, tick = () => new Promise((r) => requestAnimationFrame(r)), seen: unknown[] = [];
      const note = () => { const r = a.getBoundingClientRect(); seen.push(`${r.left - l.getBoundingClientRect().left} ${r.width} ${l.getAttributeNames().filter((n) => n.startsWith('data-facet')).length}`); };
      l.setAttribute('layout', 'column'); await tick(); note();
      l.removeAttribute('layout'); await tick(); note();
      const around = document.createElement('section'); around.innerHTML = '<div layout="anchor" style="height: 50px; width: 400px"></div>';
      document.body.append(around); around.firstElementChild!.append(a); await tick();
      const r = a.getBoundingClientRect(), o = around.firstElementChild!.getBoundingClientRect(); seen.push([r.left - o.left, r.top - o.top].join(' '));
      return seen;
    });
    expect(later).toEqual(['0 400 1', '0 400 0', '350 30']);
    await page.close();
  }, 60_000);

  // Verifies: CMP-layout-by-attribute
  test.skipIf(!has)(`${engine}: the CSS of the page wins over a layout, also in a layer named after facet-layout, and a hidden container stays hidden`, async () => {
    const page = await open('headless', `<style>@layer facet-layout, own; @layer own { .own { width: 50px } } div { height: 30px }</style>
      <section layout="anchor" style="height: 200px"><div id="a" class="own" anchor="left right top"></div></section>
      <section layout="column"><div id="b" class="own" height="80"></div></section><section layout="column" hidden id="c"><p>Text</p></section>`, engine);
    expect(await page.evaluate(() => ['a', 'b', 'c'].map((id) => { const r = document.getElementById(id)!.getBoundingClientRect(); return [r.width, r.height].join(' '); }))).toEqual(['50 30', '50 30', '0 0']);
    await page.close();
  }, 60_000);

  // Verifies: CMP-layout-by-attribute
  test.skipIf(!has)(`${engine}: a child can have a layout itself, in an element, a dialog and a tab, and another component of Facet takes none`, async () => {
    const inner = (id: string, slot = '') => `<div layout="anchor" id="${id}" anchor="fill" left="100"${slot}><div anchor="right bottom"><i></i></div></div>`;
    const page = await open('headless', `${STYLE}<style>#d::part(content) { flex: none; width: 400px; height: 300px } #t::part(panel) { height: 300px } #t { width: 400px }</style>
      <div class="area" layout="anchor">${inner('page')}</div><h5-tabs id="t" layout="anchor"><option value="a">A</option>${inner('tab', ' slot="a"')}</h5-tabs>
      <h5-dialog id="d" headline="D" layout="anchor">${inner('dialog')}</h5-dialog>
      <h5-button id="other" layout="anchor"><span id="label">Save</span></h5-button>`, engine);
    await page.evaluate(() => (document.querySelector('#d') as HTMLElement & { show(): void }).show());
    await page.waitForTimeout(250);
    const seen = await page.evaluate(() => ['page', 'tab', 'dialog'].map((id) => {
      const e = document.getElementById(id)!, o = e.getBoundingClientRect(), i = e.firstElementChild!.getBoundingClientRect();
      return [o.width, o.height, o.right - i.right, o.bottom - i.bottom, i.width].map(Math.round).join(' ');
    }));
    expect(seen).toEqual(Array(3).fill('300 300 0 0 50'));
    expect(await page.evaluate(() => [getComputedStyle(document.querySelector('#label')!).position, document.querySelector('#other')!.hasAttribute('data-facet-layout')])).toEqual(['static', false]);
    // A dialog that gives no position leaves it to the container.
    expect(await page.evaluate(async () => {
      const d = document.querySelector('#d') as HTMLElement & { layout: string; updateComplete: Promise<unknown> }, e = document.querySelector('#dialog')!;
      const seen = [getComputedStyle(e).position];
      e.setAttribute('height', '40');
      for (const layout of ['column', '']) { d.layout = layout; await d.updateComplete; seen.push(getComputedStyle(e).position); }
      return [...seen, e.hasAttribute('data-facet-item')];
    })).toEqual(['absolute', 'relative', 'relative', false]);
    await page.close();
  }, 60_000);
}

/** In a column 400 px wide with a gap of 10 px: its place as left, top, width and height. */
const STACK: [id: string, markup: string, place: string][] = [
  ['empty-first', '<div></div>', ''],
  ['content', '<div><i></i></div>', '0 0 400 20'],
  ['own', '<div height="80"><i></i></div>', '0 30 400 80'],
  ['calculated', '<div height="2*(10px+5)"></div>', '0 120 400 30'],
  ['hidden', '<div hidden><i></i></div>', ''],
  ['empty', '<p></p>', ''],
  ['anchored', '<div anchor="bottom" top="50" left="9"><i></i></div>', '0 160 400 20'],
  ['narrow', '<div class="wide"><i></i></div>', '0 190 70 20'],
  ['tall', '<div height="10" style="height: 30px"></div>', '0 220 400 30'],
  ['wrong', '<div height="-5"><i></i></div>', '0 260 400 20'],
  ['percent', '<div height="50%"><i></i></div>', '0 290 400 20'],
  ['unseen', '<div style="visibility: hidden"><i></i></div>', '0 320 400 20'],
  ['padded', '<p style="padding: 5px; border: 1px solid"><i></i></p>', '0 350 400 32'],
  ['image', `<img alt="" src="${IMAGE}">`, '0 392 400 200'],
  ['button', '<button height="40">B</button>', '0 602 400 40'],
  ['input', '<input height="40">', '0 652 400 40'],
  ['nested', '<div layout="column" gap="5"><div><i></i></div><div><i></i></div></div>', '0 702 400 45'],
  ['field', '<h5-button>Save</h5-button>', '0 757 400 *'],
  ['empty-last', '<div></div>', ''],
];
const withId = (slot = '') => STACK.map(([id, markup]) => markup.replace(/^<([\w-]+)/, `<$1 data-id="${id}"${slot}`)).join('\n');
const stacked = Object.fromEntries(STACK.filter(([, , place]) => place).map(([id, , place]) => [id, place]));
/** The places in the column, without what takes none. A button of Facet has the design's height. */
const column = (page: Page, host: string, part = '') => page.evaluate(([host, part]) => {
  const element = document.querySelector(host!)!, area = part ? element.shadowRoot!.querySelector(part)! : element, { left, top } = area.getBoundingClientRect(), { paddingLeft, paddingTop } = getComputedStyle(area);
  return Object.fromEntries([...element.querySelectorAll<HTMLElement>('[data-id]')].map((e) => [e, e.getBoundingClientRect()] as const).filter(([, r]) => r.height).map(([e, r]) =>
    [e.dataset.id!, [r.left - left - parseFloat(paddingLeft), r.top - top - parseFloat(paddingTop), r.width].map((n) => Math.round(n) || 0).join(' ') + (e.dataset.id === 'field' ? ' *' : ` ${Math.round(r.height)}`)]));
}, [host, part]);
/** Two frames, for what follows a change of a size. */
const settle = (page: Page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
/** Collects what the page reports, such as a loop of its ResizeObserver. */
const errors = (page: Page) => page.evaluate(() => { const seen: string[] = (window as never as { seen: string[] }).seen = []; addEventListener('error', (e) => seen.push((e as unknown as Error).message)); });
const reported = (page: Page) => page.evaluate(() => (window as never as { seen: string[] }).seen);
const tab = (engine: string) => (engine === 'webkit' ? 'Alt+Tab' : 'Tab');

for (const engine of ['chromium', 'firefox', 'webkit'] as const) {
  const has = engines.includes(engine);

  // Verifies: CMP-column-layout-by-attribute, CMP-layout-by-attribute, G-9
  test.skipIf(!has)(`${engine}: the column stands the same items the same way as an element, in a dialog and in a tab, in every design and without one`, async () => {
    for (const look of LOOKS) {
      const page = await open(look, `${STYLE}<style>#dialog::part(container) { box-sizing: content-box; width: 400px; max-width: none; max-height: none; padding: 20px } #tabs, .column { width: 400px }</style>
        <div class="column" layout="column" gap="10">${withId()}</div>
        <h5-tabs id="tabs" layout="column" gap="10"><option value="a">A</option><option value="b">B</option><div slot="b">Other</div>${withId(' slot="a"')}</h5-tabs>
        <h5-dialog id="dialog" headline="Place" layout="column" gap="10">${withId()}<button slot="actions" value="ok" height="3">OK</button></h5-dialog>`, engine);
      await settle(page);
      expect({ look, element: await column(page, '.column') }).toEqual({ look, element: stacked });
      expect({ look, tab: await column(page, '#tabs', '#panel-0') }).toEqual({ look, tab: stacked });
      await page.evaluate(() => (document.querySelector('#dialog') as HTMLElement & { show(): void }).show());
      await page.waitForTimeout(250);
      expect({ look, dialog: await column(page, '#dialog', '[part="content"]') }).toEqual({ look, dialog: stacked });
      // As high as the last item, with no gap after it, and nothing to scroll.
      const ends = await page.evaluate(() => [['.column', ''], ['#tabs', '#panel-0'], ['#dialog', '[part="content"]']].map(([host, part]) => {
        const element = document.querySelector(host!)!, area = part ? element.shadowRoot!.querySelector(part)! : element;
        const last = element.querySelector('[data-id="field"]')!.getBoundingClientRect().bottom;
        return [Math.round(area.getBoundingClientRect().bottom - parseFloat(getComputedStyle(area).paddingBottom) - last), getComputedStyle(area).overflowY];
      }));
      expect({ look, ends }).toEqual({ look, ends: [[0, 'visible'], [0, 'visible'], [0, 'visible']] });
      await page.close();
    }
  }, 120_000);

  // Verifies: CMP-column-layout-by-attribute
  test.skipIf(!has)(`${engine}: an item without a height leaves no gap also where the page sets every margin to 0, and takes its place once it gets one`, async () => {
    const page = await open('headless', `${STYLE}<style>* { margin: 0 }</style><div layout="column" id="c" gap="10" style="width: 400px"><div id="a"></div><div id="b"><i></i></div><div id="d" hidden><i></i></div><div id="e"><i></i></div></div>`, engine);
    await errors(page);
    const tops = () => page.evaluate(() => [...document.querySelectorAll('#c > *')].map((e) => { const r = e.getBoundingClientRect(); return r.height ? r.top - document.querySelector('#c')!.getBoundingClientRect().top : null; }));
    const after = async (change: () => void) => { await page.evaluate(change); await settle(page); return tops(); };
    await settle(page);
    expect(await tops()).toEqual([null, 0, null, 30]);
    expect(await after(() => { document.querySelector('#a')!.innerHTML = '<i></i>'; })).toEqual([0, 30, null, 60]);
    expect(await after(() => { (document.querySelector('#d') as HTMLElement).hidden = false; })).toEqual([0, 30, 60, 90]);
    expect(await after(() => { document.querySelector('#b')!.innerHTML = ''; document.querySelector('#d')!.setAttribute('height', '50'); })).toEqual([0, null, 30, 90]);
    expect(await after(() => { document.querySelector('#c')!.setAttribute('gap', '4'); })).toEqual([0, null, 24, 78]);
    expect(await after(() => { document.querySelector('#a')!.before(document.querySelector('#e')!); })).toEqual([0, 24, null, 48]);
    expect(await after(() => { document.querySelector('#c')!.removeAttribute('gap'); })).toEqual([0, 20, null, 40]);
    // Shown only later, with an item that is filled meanwhile.
    expect(await after(() => { const c = document.querySelector('#c') as HTMLElement; c.hidden = true; c.setAttribute('gap', '6'); document.querySelector('#b')!.innerHTML = '<i></i>'; })).toEqual([null, null, null, null]);
    expect(await after(() => { (document.querySelector('#c') as HTMLElement).hidden = false; })).toEqual([0, 26, 52, 78]);
    expect(await reported(page)).toEqual([]);
    await page.close();
  }, 60_000);

  // Verifies: CMP-column-layout-by-attribute
  test.skipIf(!has)(`${engine}: a height comes from the attribute, the page or the layout around it, and percentages refer to it; without one they have no effect`, async () => {
    const items = '<div class="p" height="50%"><i></i></div><div class="q" height="50%-20px"><i></i></div><div height="100"></div>';
    const page = await open('headless', `${STYLE}<div layout="column" id="attribute" height="200" gap="10%">${items}</div>
      <div layout="column" id="css" height="50" gap="10%" style="height: 200px">${items}</div>
      <div style="height: 300px" layout="anchor"><div layout="column" id="anchored" gap="10%" anchor="fill" bottom="100">${items}</div></div>
      <div layout="column" id="none" gap="10%">${items}</div>
      <h5-tabs id="tab" layout="column" gap="10%"><option value="a">A</option>${items.replaceAll('<div', '<div slot="a"')}</h5-tabs><style>#tab::part(panel) { height: 200px }</style>`, engine);
    await settle(page);
    const seen = await page.evaluate(() => Object.fromEntries(['attribute', 'css', 'anchored', 'none', 'tab'].map((id) => {
      const host = document.getElementById(id)!, area = host.shadowRoot?.querySelector('.column') ?? host, [p, q] = ['.p', '.q'].map((c) => host.querySelector(c)!.getBoundingClientRect());
      const { paddingTop, paddingBottom } = getComputedStyle(area);
      return [id, [area.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom), p!.height, q!.height, q!.top - p!.bottom, area.scrollHeight > area.clientHeight, area.getAttribute('tabindex')].join(' ')];
    })));
    const high = '200 100 80 20 true 0';
    expect(seen).toEqual({ attribute: high, css: high, anchored: high, none: '140 20 20 0 false ', tab: high });
    await page.close();
  }, 60_000);

  // Verifies: CMP-column-layout-by-attribute, ACC-wcag-in-the-framework
  test.skipIf(!has)(`${engine}: while its items are higher the column is reached and scrolled with the keyboard, never to the side, and then it is no tab stop`, async () => {
    const page = await open('headless', `${STYLE}<button id="before">B</button><div layout="column" id="c" height="100" style="width: 200px"><div height="300" id="i" style="width: 500px"></div></div>`, engine);
    await settle(page);
    await errors(page);
    const area = page.locator('#c');
    await page.locator('#before').focus();
    await page.keyboard.press(tab(engine));
    expect(await area.evaluate((e) => e.matches(':focus-visible'))).toBe(true);
    await page.keyboard.press('End');
    await page.waitForTimeout(600);
    expect(await area.evaluate((e) => [e.scrollTop, e.scrollTop + e.clientHeight === e.scrollHeight])).toEqual([200, true]);
    await page.keyboard.press('ArrowRight');
    await page.mouse.move(100, 60);
    await page.mouse.wheel(200, 0);
    await page.waitForTimeout(300);
    expect(await area.evaluate((e) => [e.scrollLeft, getComputedStyle(e).overflowX, getComputedStyle(e).overflowY])).toEqual([0, 'hidden', 'auto']);
    // Another layout, or none, has no such stop.
    const stops = await page.evaluate(async () => {
      const dialog = Object.assign(document.createElement('h5-dialog'), { headline: 'D', layout: 'column' }) as unknown as HTMLElement & { layout: string; show(): void; updateComplete: Promise<unknown> }, seen: boolean[] = [];
      dialog.innerHTML = '<div height="5000"></div>';
      document.body.append(dialog);
      await dialog.updateComplete;
      dialog.show();
      for (const layout of ['column', 'anchor', 'column', '']) {
        dialog.layout = layout;
        await dialog.updateComplete;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        seen.push(dialog.shadowRoot!.querySelector('[part="content"]')!.hasAttribute('tabindex'));
      }
      dialog.remove();
      return seen;
    });
    expect(stops).toEqual([true, false, true, false]);
    await page.evaluate(() => document.querySelector('#i')!.setAttribute('height', '60'));
    await settle(page);
    expect(await area.evaluate((e) => [e.hasAttribute('tabindex'), getComputedStyle(e).overflowY])).toEqual([false, 'visible']);
    expect(await reported(page)).toEqual([]);
    await page.close();
  }, 60_000);

  // Verifies: CMP-column-layout-by-attribute, ACC-wcag-in-the-framework
  test.skipIf(!has)(`${engine}: the focus ring of an item is seen on every side at the edge of the column, in a dialog and a tab too`, async () => {
    const items = ['first', 'middle', 'last'].map((id) => `<button id="${id}" height="80">${id}</button>`).join('');
    const ring = '<style>button { outline-offset: 2px !important; border: 0 } button:focus { outline: 3px solid rgb(255, 0, 0) !important }</style>';
    for (const [name, markup, show] of [
      ['element', `<div layout="column" height="130" gap="12" style="width: 210px; margin: 40px; padding: 5px">${items}</div>`, false],
      ['tab', `<h5-tabs id="t" layout="column" gap="12" label="T" style="display: block; width: 200px; margin: 40px"><option value="a">A</option>${items.replaceAll('<button', '<button slot="a"')}</h5-tabs><style>#t::part(panel) { height: 120px }</style>`, false],
      ['dialog', `<h5-dialog id="d" headline="D" layout="column" gap="12">${items}</h5-dialog><style>#d::part(content) { flex: none; height: 120px }</style>`, true],
    ] as const) {
      const page = await open('headless', ring + markup, engine);
      if (show) await page.evaluate(() => (document.querySelector('#d') as HTMLElement & { show(): void }).show());
      await page.waitForTimeout(250);
      const seen: Record<string, boolean[]> = {};
      for (const id of ['first', 'middle', 'last']) {
        // Firefox leaves an item where it is when a part of it is in view.
        await page.locator(`#${id}`).evaluate((e: HTMLElement) => { e.focus(); e.scrollIntoView({ block: 'nearest' }); });
        await page.waitForTimeout(100);
        const r = (await page.locator(`#${id}`).boundingBox())!, shot = (await page.screenshot()).toString('base64');
        seen[id] = await page.evaluate(async ([src, points]) => {
          const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${src}`)).blob()), context = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
          context.drawImage(image, 0, 0);
          return points.map(([x, y]) => { const [red, green] = context.getImageData(Math.round(x!), Math.round(y!), 1, 1).data; return red! > 200 && green! < 60; });
        // The outermost pixel of the ring above, below, left and right of the item.
        }, [shot, [[r.x + r.width / 2, r.y - 5], [r.x + r.width / 2, r.y + r.height + 4], [r.x - 5, r.y + r.height / 2], [r.x + r.width + 4, r.y + r.height / 2]]] as [string, number[][]]);
      }
      const all = [true, true, true, true];
      expect({ name, seen }).toEqual({ name, seen: { first: all, middle: all, last: all } });
      await page.close();
    }
  }, 60_000);

  // Verifies: CMP-column-layout-by-attribute
  test.skipIf(!has)(`${engine}: the room for the focus ring makes nothing around the column scroll, and takes no press beside it`, async () => {
    const tabs = (style: string) => `<h5-tabs layout="column" style="display: block; ${style}"><option value="a">A</option><div slot="a" height="900"></div></h5-tabs>`;
    for (const [name, markup] of [
      ['window', tabs('height: 100vh')], ['right to left', `<div dir="rtl">${tabs('height: 100vh')}</div>`],
      ['scroller', `<div id="s" style="overflow: auto; width: 300px; height: 200px">${tabs('height: 200px')}</div>`],
    ] as const) {
      const page = await open('headless', `<style>body { margin: 0 }</style>${markup}`, engine);
      await settle(page);
      const over = await page.evaluate(() => { const s = document.querySelector('#s') ?? document.scrollingElement!; return [s.scrollWidth - s.clientWidth, s.scrollHeight - s.clientHeight]; });
      expect({ name, over }).toEqual({ name, over: [0, 0] });
      await page.close();
    }
    const page = await open('headless', `<style>body { margin: 0 }</style>${tabs('height: 133px')}<div id="below" style="height: 50px"></div>`, engine);
    await settle(page);
    const beside = await page.evaluate(() => {
      const root = document.querySelector('h5-tabs')!.shadowRoot!, panel = root.querySelector('.column')!;
      panel.scrollTop = 50;
      const top = panel.getBoundingClientRect().top + parseFloat(getComputedStyle(panel).paddingTop);
      return [parseFloat(getComputedStyle(panel).paddingTop), root.elementFromPoint(20, top - 3)?.closest('[part]')?.getAttribute('part') === 'panel', document.elementFromPoint(20, 135)?.id];
    });
    expect(beside).toEqual([5, false, 'below']);
    await page.close();
  }, 60_000);

  // Verifies: CMP-column-layout-by-attribute
  test.skipIf(!has)(`${engine}: an empty item with a height in percent takes no place where the column has no height, and comes to rest`, async () => {
    const items = '<div class="e" height="50%"></div><div class="t"><i></i></div>';
    const page = await open('headless', `${STYLE}<div layout="column" id="c" gap="20">${items}</div><h5-tabs id="t" layout="column" gap="20"><option value="a">A</option>${items.replaceAll('<div', '<div slot="a"')}</h5-tabs>`, engine);
    await errors(page);
    const seen = await page.evaluate(async () => {
      let changes = 0;
      const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
      await wait(100);
      new MutationObserver((r) => { changes += r.length; }).observe(document.body, { subtree: true, attributes: true });
      await wait(300);
      const c = document.querySelector('#c')!, e = c.querySelector('.e')!, t = c.querySelector('.t')!, top = () => t.getBoundingClientRect().top - c.getBoundingClientRect().top;
      const rest = [changes, top(), getComputedStyle(e).visibility];
      c.setAttribute('height', '200'); await wait(50);
      return [...rest, top(), e.getBoundingClientRect().height];
    });
    expect(seen).toEqual([0, 0, 'hidden', 120, 100]);
    expect(await reported(page)).toEqual([]);
    await page.close();
  }, 60_000);

  // Verifies: CMP-column-layout-by-attribute
  test.skipIf(!has)(`${engine}: a column scrolls for what stands in an item without a box, and the focus does not scroll it to the side`, async () => {
    const page = await open('headless', `${STYLE}<div layout="column" id="c" height="100" style="width: 200px"><div style="display: contents"><div style="flex: none; height: 400px"></div></div></div>
      <div layout="column" id="s" height="100" style="width: 200px"><div height="300" style="width: 600px"><button id="b" style="margin-left: 500px">B</button></div></div>`, engine);
    await settle(page);
    expect(await page.evaluate(() => [getComputedStyle(document.querySelector('#c')!).overflowY, document.querySelector('#c')!.getAttribute('tabindex')])).toEqual(['auto', '0']);
    // Filled later, as a framework renders a list, also in a dialog and in tabs.
    const later = await page.evaluate(async () => {
      const seen: string[] = [], wrapper = (slot = '') => `<div style="display: contents" class="w"${slot}></div>`;
      const around = document.createElement('div');
      around.innerHTML = `<style>h5-dialog::part(content) { flex: none; height: 100px } h5-tabs::part(panel) { height: 100px }</style><div layout="column" height="100">${wrapper()}</div>
        <h5-dialog headline="D" layout="column">${wrapper()}</h5-dialog><h5-tabs layout="column"><option value="a">A</option>${wrapper(' slot="a"')}</h5-tabs>`;
      document.body.append(around);
      await new Promise((r) => setTimeout(r, 100));
      around.querySelector<HTMLElement & { show(): void }>('h5-dialog')!.show();
      await new Promise((r) => setTimeout(r, 250));
      for (const w of around.querySelectorAll('.w')) w.innerHTML = '<p>Text</p>'.repeat(20);
      await new Promise((r) => setTimeout(r, 100));
      for (const e of [around.querySelector('[height]')!, ...[...around.querySelectorAll('h5-dialog, h5-tabs')].map((h) => h.shadowRoot!.querySelector('.column')!)]) seen.push([getComputedStyle(e).overflowY, e.getAttribute('tabindex')].join(' '));
      around.remove();
      return seen;
    });
    expect(later).toEqual(['auto 0', 'auto 0', 'auto 0']);
    await page.locator('#b').evaluate((e: HTMLElement) => e.focus());
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => document.querySelector('#s')!.scrollLeft)).toBe(0);
    await page.close();
  }, 60_000);

  // Verifies: CMP-layout-by-attribute
  test.skipIf(!has)(`${engine}: a dialog and a popover of the browser stay closed and where the browser places them`, async () => {
    const page = await open('headless', `${STYLE}<dialog id="d" layout="column"><p>A</p></dialog><div popover id="p" layout="column"><p>A</p></div>
      <div class="area" layout="anchor"><dialog id="child"><p>A</p></dialog><div popover id="pop" anchor="fill">A</div>
      <div style="display: contents" id="none" anchor="bottom right"><p id="in">A</p></div></div>`, engine);
    const style = () => page.evaluate(() => ['d', 'p', 'child'].map((id) => { const s = getComputedStyle(document.getElementById(id)!); return [s.display, s.position].join(' '); }));
    expect((await style()).map((s) => s.split(' ')[0])).toEqual(['none', 'none', 'none']);
    await page.evaluate(() => { for (const id of ['d', 'child']) (document.getElementById(id) as HTMLDialogElement).showModal(); document.getElementById('p')!.showPopover(); });
    expect(await style()).toEqual(['flex fixed', 'flex fixed', 'block fixed']);
    expect(await page.evaluate(() => document.getElementById('child')!.getBoundingClientRect().height < 300)).toBe(true);
    // A popover as a child, and an element without a box with what stands in it.
    expect(await page.evaluate(() => {
      const pop = document.getElementById('pop')!, closed = getComputedStyle(pop).display;
      pop.showPopover();
      const r = pop.getBoundingClientRect();
      return [closed, Math.abs(r.left + r.right - document.documentElement.clientWidth) < 2 && r.width < 200, getComputedStyle(document.getElementById('none')!).display, getComputedStyle(document.getElementById('in')!).position];
    })).toEqual(['none', true, 'contents', 'static']);
    await page.close();
  }, 60_000);

  // Verifies: CMP-layout-by-attribute
  test.skipIf(!has)(`${engine}: what a layout sets is gone once it no longer applies, and a tabindex of the page stays`, async () => {
    const page = await open('headless', `${STYLE}<div layout="column" id="c" height="50"><div id="i" height="300"></div><p id="e"></p></div><div layout="column" id="own" height="50"><div height="300" id="o"></div></div>
      <h5-dialog id="d" headline="D" layout="anchor"><div layout="anchor" id="inner" style="height: 50px"><i></i></div></h5-dialog>`, engine);
    await settle(page);
    const seen = await page.evaluate(async () => {
      const $ = (id: string) => document.getElementById(id)!, tick = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const own = (e: Element) => e.getAttributeNames().filter((n) => n.startsWith('data-facet') || n === 'tabindex').sort().join();
      const out = [own($('c')), own($('e'))];
      // A copy has what the original had: without the layout, nothing of it stays.
      const copy = $('c').cloneNode() as Element; copy.removeAttribute('layout'); document.body.append(copy);
      $('c').focus(); $('i').setAttribute('height', '10'); await tick();
      out.push(own(copy), String(document.activeElement === $('c')));
      $('c').blur(); await tick(); out.push(own($('c')));
      $('i').setAttribute('height', '300'); await tick(); $('c').removeAttribute('layout'); await tick(); out.push(own($('c')), own($('e')));
      $('own').setAttribute('tabindex', '-1'); $('o').setAttribute('height', '10'); await tick(); out.push($('own').getAttribute('tabindex')!);
      const inner = $('inner'); out.push(own(inner)); $('d').remove(); document.body.append(inner); await tick(); out.push(own(inner), getComputedStyle(inner).position);
      return out;
    });
    const scrolling = 'data-facet-layout,data-facet-scrolls,data-facet-stop,tabindex';
    expect(seen).toEqual([scrolling, 'data-facet-empty', '', 'true', 'data-facet-layout', '', '', '-1', 'data-facet-item,data-facet-layout', 'data-facet-layout', 'relative']);
    await page.close();
  }, 60_000);

  // Verifies: CMP-anchor-layout-with-size
  test.skipIf(!has)(`${engine}: the CSS of the page may let out what lies beyond an anchor container`, async () => {
    const page = await open('headless', `<style>body { margin: 0 }</style><div layout="anchor" style="height: 50px; overflow: visible"><button id="out" anchor="top:80 left:10">Out</button></div>`, engine);
    expect(await page.evaluate(() => document.elementFromPoint(15, 85)?.id)).toBe('out');
    await page.close();
  }, 60_000);
}

// Verifies: CMP-column-layout-by-attribute
test.skipIf(!engines.includes('chromium'))('with scroll bars that take room, a column comes to rest whose items are lower beside the bar', async () => {
  // Playwright hides the scroll bars of Chromium.
  const classic = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
  try {
    const first = await open('headless', '', 'chromium'), origin = await first.evaluate(() => location.origin);
    await first.close();
    const page = await classic.newPage(), image = `<img alt="" src="${IMAGE}">`;
    await page.route(`${origin}/bars.html`, (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><script>seen = []; addEventListener('error', (e) => seen.push(e.message));</script><script type="module" src="/headless/facet.js"></script>
      <div layout="column" id="c" height="196" style="width: 400px">${image}</div><h5-tabs id="t" layout="column" style="display: block; width: 400px"><option value="a">A</option>${image.replace('<img', '<img slot="a"')}</h5-tabs><style>#t::part(panel) { height: 196px }</style>` }));
    await page.goto(`${origin}/bars.html`);
    await page.waitForTimeout(300);
    const seen = await page.evaluate(async () => {
      const c = document.querySelector<HTMLElement>('#c')!, panel = document.querySelector('#t')!.shadowRoot!.querySelector<HTMLElement>('.column')!;
      let changes = 0;
      const replace = CSSStyleSheet.prototype.replaceSync;
      CSSStyleSheet.prototype.replaceSync = function (css) { changes++; replace.call(this, css); };
      const observer = new MutationObserver((r) => { changes += r.length; });
      for (const e of [c, panel]) observer.observe(e, { attributes: true });
      await new Promise((r) => setTimeout(r, 400));
      return [changes, getComputedStyle(c).overflowY, getComputedStyle(panel).overflowY, (window as never as { seen: string[] }).seen];
    });
    expect(seen).toEqual([0, 'auto', 'auto', []]);
  } finally { await classic.close(); }
}, 60_000);
