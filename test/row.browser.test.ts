/** The row in a real browser (CMP-row-with-offsets), in every engine. */
import { expect, test } from 'bun:test';
import type { Page } from 'playwright-core';
import { LOOKS, engines, open } from './browser/page';

const STYLE = '<style>body { margin: 0 } p, i { margin: 0; height: 20px } figure { margin-block: 0 } .own { width: 100px } #box { width: 1100px }</style>';
const body = (row: string) => `${STYLE}<div id="box">${row}</div>`;

/**
 * The children of the first row, after the box has the width and the row the content: left, top and
 * width of each. Without a width or a content, as they are.
 */
const places = (page: Page, width?: number, markup?: string, selector = 'h5-row') => page.evaluate(async ([width, markup, selector]) => {
  const box = document.querySelector<HTMLElement>('#box')!;
  if (markup !== undefined) box.innerHTML = markup as string;
  if (width) box.style.width = `${width}px`;
  const row = box.querySelector(selector as string)! as Element & { updateComplete: Promise<unknown> };
  await row.updateComplete;
  const from = row.getBoundingClientRect();
  return [...row.children].filter((c) => c.getClientRects().length).map((c) => {
    const r = c.getBoundingClientRect();
    return [r.left - from.left, r.top - from.top, r.width].map((n) => Math.round(n) || 0).join(' ');
  });
}, [width, markup, selector] as const);
/** Where children of so many columns stand in a row of this width, as the decision says it. */
const split = (width: number, spans: number[], top = 0) => {
  let left = 0;
  return spans.map((n) => {
    const own = (width + 24) * n / 12 - 24, place = [left, top, own].map(Math.round).join(' ');
    left += own + 24;
    return place;
  });
};
const row = (children: string, attributes = '') => `<h5-row ${attributes}>${children}</h5-row>`;
const named = (...columns: string[]) => columns.map((c) => `<p columns="${c}">x</p>`).join('');

for (const engine of ['chromium', 'firefox', 'webkit'] as const) {
  const has = engines.includes(engine);

  // Verifies: CMP-row-with-offsets, G-9
  test.skipIf(!has)(`${engine}: a child takes the columns it names, the others share the rest, the same in every design and without one`, async () => {
    for (const look of LOOKS) {
      const page = await open(look, body(row('')), engine);
      for (let n = 1; n < 12; n++) expect({ look, n, at: await places(page, 1100, row(named(`${n}`, `${12 - n}`))) }).toEqual({ look, n, at: split(1100, [n, 12 - n]) });
      expect(await places(page, 1100, row(named('12', '3', '6', '3')))).toEqual([...split(1100, [12]), ...split(1100, [3, 6, 3], 20)]);
      expect(await places(page, 1100, row('<p>x</p><p>longer text</p><p></p>'))).toEqual(split(1100, [4, 4, 4]));
      expect(await places(page, 1100, row('<p columns="6">x</p><p>x</p><h5-button>Save</h5-button>'))).toEqual(split(1100, [6, 3, 3]));
      expect(await places(page, 1100, row('<p columns="8">x</p><p columns="6">x</p>'))).toEqual([...split(1100, [8]), ...split(1100, [6], 20)]);
      await page.close();
    }
  }, 120_000);

  // Verifies: CMP-row-with-offsets
  test.skipIf(!has)(`${engine}: columns changes at the width of each size, which is that of the row and not of the window`, async () => {
    const page = await open('compact', body(row(named('12 sm:6 md:5 lg:4 xl:3 2xl:2', '12 sm:6 md:7 lg:8 xl:9 2xl:10'))), engine);
    for (const [size, below, from] of [[576, 12, 6], [768, 6, 5], [1024, 5, 4], [1280, 4, 3], [1536, 3, 2]] as const) {
      const at = (n: number, width: number) => (n === 12 ? [...split(width, [12]), ...split(width, [12], 20)] : split(width, [n, 12 - n]));
      expect({ size, places: [await places(page, size - 1), await places(page, size)] }).toEqual({ size, places: [at(below, size - 1), at(from, size)] });
    }
    // The order in the attribute does not count, and a wrong value is as if it were not there.
    expect(await places(page, 800, row(named('lg:3 md:4 2', '13 md:4 0 x:5 md:0 sm:6', 'foo 4')))).toEqual(split(800, [4, 4, 4]));
    // None applies yet: the whole row.
    expect(await places(page, 700, row(named('md:6', 'md:6')))).toEqual([...split(700, [12]), ...split(700, [12], 20)]);
    await page.close();
  }, 60_000);

  // Verifies: CMP-row-with-offsets
  test.skipIf(!has)(`${engine}: what fills twelve columns stays in one line, whatever the width`, async () => {
    const page = await open('headless', body(row('')), engine);
    const wrapped = await page.evaluate((sets) => {
      const box = document.querySelector<HTMLElement>('#box')!, found: string[] = [];
      for (const set of sets) {
        box.innerHTML = `<h5-row>${set.map((n) => `<p columns="${n}">x</p>`).join('')}</h5-row>`;
        for (let width = 300; width < 1700; width += 7.3) {
          box.style.width = `${width}px`;
          if (box.firstElementChild!.getBoundingClientRect().height > 20.5) found.push(`${set} at ${width}`);
        }
      }
      return found;
    }, [Array(12).fill(1), Array(6).fill(2), [4, 4, 4], [5, 7], [1, 10, 1], [2, 3, 7]] as number[][]);
    expect(wrapped).toEqual([]);
    await page.close();
  }, 120_000);

  // Verifies: CMP-row-with-offsets
  test.skipIf(!has)(`${engine}: a row in a column of a row splits its own width; what is not displayed or the browser places takes no column`, async () => {
    const page = await open('compact', body(''), engine);
    const nested = row(`<h5-row columns="6" id="inner" gap="0">${named('12 sm:6', '12 sm:6')}</h5-row><div columns="6"><p columns="3">deep</p></div>`, 'gap="30"');
    expect(await places(page, 1100, nested)).toEqual(split(1100, [6, 6]));
    // 538 px wide, below sm, although the row around it is above lg.
    expect(await places(page, 1100, nested, '#inner')).toEqual(['0 0 538', '0 20 538']);
    expect(await places(page, 1400, nested, '#inner')).toEqual(split(688, [6, 6]));
    expect(await page.evaluate(() => Math.round(document.querySelector('[columns="3"]')!.getBoundingClientRect().width))).toBe(688);
    expect(await places(page, 1100, row('<p>x</p><p hidden>x</p><p style="display: none" columns="3">x</p><dialog>x</dialog><div popover>x</div><p>x</p>'))).toEqual(split(1100, [6, 6]));
    // An open dialog stands where the browser puts it.
    expect(await page.evaluate(() => { const d = document.querySelector('dialog')!; d.showModal(); const r = d.getBoundingClientRect(); return Math.abs(r.left + r.right - document.documentElement.clientWidth) < 2; })).toBe(true);
    await page.close();
  }, 60_000);

  // Verifies: CMP-row-with-offsets
  test.skipIf(!has)(`${engine}: gap, align, align-self and justify place the children, also from right to left`, async () => {
    const page = await open('compact', body(''), engine);
    const tops = async (attributes: string, own = '') => {
      await places(page, 1100, row(`<p ${own}>x</p><i style="height: 60px"></i>`, attributes));
      return page.evaluate(() => { const r = document.querySelector('h5-row')!, c = r.firstElementChild as HTMLElement; c.style.height = c.hasAttribute('data-auto') ? 'auto' : ''; const a = c.getBoundingClientRect(); return [a.top - r.getBoundingClientRect().top, a.height].map(Math.round).join(' '); });
    };
    expect(await tops('', 'data-auto')).toBe('0 60');
    expect([await tops('align="start"'), await tops('align="center"'), await tops('align="end"')]).toEqual(['0 20', '20 20', '40 20']);
    expect([await tops('align="end"', 'align-self="start"'), await tops('', 'align-self="center"'), await tops('', 'align-self="end"')]).toEqual(['0 20', '20 20', '40 20']);
    const lefts = async (justify: string, dir = 'ltr') => (await places(page, 1100, row(named('3', '3'), `justify="${justify}" dir="${dir}"`))).map((p) => Number(p.split(' ')[0]));
    // Two children of 257 px and the gutter leave 562 px.
    expect(await lefts('start')).toEqual([0, 281]);
    expect(await lefts('center')).toEqual([281, 562]);
    expect(await lefts('end')).toEqual([562, 843]);
    expect(await lefts('between')).toEqual([0, 843]);
    expect(await lefts('around')).toEqual([141, 703]);
    expect(await lefts('evenly')).toEqual([187, 656]);
    expect(await lefts('wrong')).toEqual([0, 281]);
    expect(await lefts('start', 'rtl')).toEqual([843, 562]);
    expect(await lefts('end', 'rtl')).toEqual([281, 0]);
    const two = async (gap: string) => (await places(page, 1100, row(named('12', '12'), gap)))[1];
    expect([await two(''), await two('gap="16"'), await two('gap="1rem"'), await two('gap="-4"'), await two('gap="10%"')]).toEqual(['0 20 1100', '0 36 1100', '0 36 1100', '0 20 1100', '0 20 1100']);
    await page.close();
  }, 60_000);

  // Verifies: CMP-row-with-offsets
  test.skipIf(!has)(`${engine}: the CSS of the page wins, the children stay untouched, and the split follows every change`, async () => {
    const page = await open('compact', body(`${row('<p columns="6" class="own">x</p><p>x</p>')}`), engine);
    expect(await places(page)).toEqual(['0 0 100', '124 0 976']);
    const markup = '<p columns="12 md:6" class="a" style="color: red"><button>A</button></p><p><button>B</button></p><figure columns="3"><button>C</button></figure>';
    await places(page, 1100, row(markup));
    expect(await page.evaluate(() => document.querySelector('h5-row')!.innerHTML)).toBe(markup);
    const reached: string[] = [];
    for (let i = 0; i < 3; i++) { await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); reached.push(await page.evaluate(() => document.activeElement!.textContent!)); }
    expect(reached).toEqual(['A', 'B', 'C']);
    expect(await places(page)).toEqual(split(1100, [6, 3, 3]));
    await page.evaluate(() => { document.querySelector('p')!.setAttribute('columns', '3'); document.querySelector('figure')!.remove(); });
    expect(await places(page)).toEqual(split(1100, [3, 9]));
    await page.evaluate(() => document.querySelector('h5-row')!.append(Object.assign(document.createElement('p'), { textContent: 'new' })));
    expect(await places(page, 824)).toEqual(['0 0 188', '212 0 294', '530 0 294']);
    // As high as its lines, never wider than its container, and properties work as attributes.
    expect(await page.evaluate(async () => {
      const r = document.querySelector('h5-row')! as HTMLElement & { gap: unknown; justify: string; updateComplete: Promise<unknown> };
      r.innerHTML = `<p columns="12">${'x'.repeat(500)}</p><p columns="12">x</p>`;
      r.gap = 10; r.justify = 'end';
      await r.updateComplete;
      return [r.offsetHeight, r.offsetWidth, r.firstElementChild!.getBoundingClientRect().width, r.getAttribute('justify'), r.getAttribute('role')];
    })).toEqual([50, 824, 824, 'end', null]);
    await page.close();
  }, 60_000);

  // Verifies: CMP-row-with-offsets
  test.skipIf(!has)(`${engine}: a column keeps its width whatever a child holds or sets for itself, and a hidden row and an open popover take no place`, async () => {
    const page = await open('compact', body(''), engine), long = 'x'.repeat(400);
    expect(await places(page, 1100, row(`<p>${long}</p><p>x</p>`))).toEqual(split(1100, [6, 6]));
    expect(await places(page, 1100, row('<p columns="6" style="padding: 0 20px; border: 1px solid">x</p><p columns="6">x</p>'))).toEqual(split(1100, [6, 6]));
    expect(await places(page, 400, row('<p columns="6" style="width: 900px">x</p>'))).toEqual(['0 0 400']);
    // A data table names its own columns with `columns`, whatever number stands in it. The row
    // ignores them, and an element around it names those of the row.
    const table = `<h5-data-table columns='[{"key":"a","label":"Top 6 cities"}]' rows='[{"a":"1"}]'></h5-data-table>`;
    expect(await places(page, 1100, row(`<p>x</p>${table}<p>x</p>`))).toEqual(split(1100, [4, 4, 4]));
    expect(await places(page, 1100, row(`<div columns="8">${table}</div><p>x</p>`))).toEqual(split(1100, [8, 4]));
    expect(await page.evaluate(() => document.querySelector('h5-data-table')!.shadowRoot!.querySelectorAll('[role="columnheader"], th').length)).toBe(1);
    // Without columns, flex: none lets a width of the page win, as the description says.
    expect(await places(page, 1100, row('<p style="width: 100px; flex: none">x</p><p>x</p>'))).toEqual(['0 0 100', '124 0 976']);
    // Parts are equal with the same padding, and a wider one adds to its part.
    expect(await places(page, 1100, row('<p style="padding: 0 9px">x</p><p style="padding: 0 9px">x</p>'))).toEqual(split(1100, [6, 6]));
    expect(await places(page, 1100, row('<p style="padding: 0 40px">x</p><p>x</p>'))).toEqual(['0 0 578', '602 0 498']);
    expect(await places(page, 1100, row('<p>x</p><div popover id="pop">x</div><p>x</p>'))).toEqual(split(1100, [6, 6]));
    expect(await page.evaluate(() => {
      const pop = document.querySelector<HTMLElement>('#pop')!;
      pop.showPopover();
      const r = pop.getBoundingClientRect();
      return [Math.abs(r.left + r.right - document.documentElement.clientWidth) < 2, [...document.querySelectorAll('h5-row p')].map((p) => Math.round(p.getBoundingClientRect().width))];
    })).toEqual([true, [538, 538]]);
    await places(page, 1100, row(`<p columns="6">${long}${long}</p>`, 'style="height: 10px"'));
    expect(await page.evaluate(() => {
      const r = document.querySelector<HTMLElement>('h5-row')!, scrolls = [r, r.shadowRoot!.querySelector('[part="row"]')!].flatMap((e) => [getComputedStyle(e).overflowX, getComputedStyle(e).overflowY]);
      r.hidden = true;
      return [...new Set(scrolls), r.getClientRects().length];
    })).toEqual(['visible', 0]);
    await page.close();
  }, 60_000);

  // Verifies: CMP-row-with-offsets
  test.skipIf(!has)(`${engine}: in a dialog, the width that the description names lets a row split`, async () => {
    for (const look of LOOKS) {
      const page = await open(look, `<style>h5-dialog > h5-row { width: 30rem; max-width: 100% }</style><h5-dialog headline="Name">${row(named('6', '6'))}</h5-dialog>`, engine);
      const at = async (width: number) => {
        await page.setViewportSize({ width, height: 700 });
        return page.evaluate(async () => {
          const d = document.querySelector<HTMLElement & { show(): void; open: boolean }>('h5-dialog')!;
          if (!d.open) d.show();
          await new Promise((r) => setTimeout(r, 300));
          const r = document.querySelector('h5-row')!.getBoundingClientRect(), box = d.shadowRoot!.querySelector('dialog')!.getBoundingClientRect(), [a, b] = [...document.querySelectorAll('h5-row p')].map((p) => p.getBoundingClientRect());
          return { wide: r.width > 400, inside: box.left >= 0 && r.left >= box.left && r.right <= box.right && box.right <= innerWidth, line: a!.top === b!.top };
        });
      };
      expect({ look, large: await at(1280), small: await at(360) }).toEqual({ look, large: { wide: true, inside: true, line: true }, small: { wide: false, inside: true, line: true } });
      await page.close();
    }
  }, 60_000);

  // Verifies: CMP-row-with-offsets
  test.skipIf(!has)(`${engine}: offset leaves columns empty before a child, per size, from either side, and under a reset of the page`, async () => {
    const page = await open('compact', `<style>* { margin: 0 }</style>${body('')}`, engine);
    const at = (width: number, skip: number, n: number, top = 0) => [(width + 24) * skip / 12, top, (width + 24) * n / 12 - 24].map(Math.round).join(' ');
    for (let n = 0; n < 12; n++) expect({ n, at: await places(page, 1100, row(`<p columns="1" offset="${n}">x</p>`)) }).toEqual({ n, at: [at(1100, n, 1)] });
    expect(await places(page, 1100, row('<p columns="4" offset="2">x</p><p columns="4" offset="2">x</p>'))).toEqual([at(1100, 2, 4), at(1100, 8, 4)]);
    // No room left: the child goes to the next line with its offset.
    expect(await places(page, 1100, row('<p columns="6">x</p><p columns="6" offset="3">x</p>'))).toEqual([at(1100, 0, 6), at(1100, 3, 6, 20)]);
    // Without columns, it shares what the offset leaves.
    expect(await places(page, 1100, row('<p offset="6">x</p><p>x</p>'))).toEqual([at(1100, 6, 3), at(1100, 9, 3)]);
    for (const [width, skip] of [[575, 0], [576, 1], [768, 2], [1024, 0], [1280, 4], [1536, 5]] as const) {
      expect({ width, at: await places(page, width, row('<p columns="6" offset="sm:1 md:2 lg:0 xl:4 2xl:5">x</p>')) }).toEqual({ width, at: [at(width, skip, 6)] });
    }
    expect(await places(page, 1100, row('<p columns="6" offset="12 auto -1 x:3">x</p>'))).toEqual([at(1100, 0, 6)]);
    // From right to left, the empty columns are on the right.
    expect(await places(page, 1100, row('<p columns="4" offset="2">x</p>', 'dir="rtl"'))).toEqual([at(1100, 6, 4)]);
    // The direction of a child does not count, only that of the row.
    for (const dir of ['dir="rtl"', 'dir="auto"', 'style="writing-mode: vertical-rl"']) expect({ dir, at: (await places(page, 1100, row(`<p columns="4">x</p><p columns="4" offset="2" ${dir}>\u05d0</p>`)))[1] }).toEqual({ dir, at: at(1100, 6, 4) });
    expect((await places(page, 1100, row('<p columns="4">x</p><p columns="4" offset="2" dir="ltr">x</p>', 'dir="rtl"')))[1]).toBe(at(1100, 2, 4));
    expect((await places(page, 1100, row('<p columns="6">x</p><h5-data-table offset="3"></h5-data-table>')))[1]).toBe(at(1100, 9, 3));
    // Over twelve, it reaches over the end, as the description says.
    expect(await places(page, 1100, row('<p columns="6" offset="9">x</p>'))).toEqual([at(1100, 9, 6)]);
    const broken = await page.evaluate(() => {
      const box = document.querySelector<HTMLElement>('#box')!, found: string[] = [];
      for (const [a, offset, b] of [[1, 8, 3], [1, 5, 6], [2, 1, 9], [4, 7, 1], [3, 2, 7]]) {
        box.innerHTML = `<h5-row><p columns="${a}">x</p><p columns="${b}" offset="${offset}">x</p></h5-row>`;
        for (let width = 300; width < 1700; width += 7.3) {
          box.style.width = `${width}px`;
          if (box.firstElementChild!.getBoundingClientRect().height > 20.5) found.push(`${a} ${offset} ${b} at ${width}`);
        }
      }
      return found;
    });
    expect(broken).toEqual([]);
    await page.close();
  }, 60_000);

  // Verifies: CMP-row-with-offsets
  test.skipIf(!has)(`${engine}: columns="auto" is as wide as the content, per size, and never wider than the row`, async () => {
    const page = await open('compact', body(''), engine), eighty = '<b style="display: inline-block; width: 80px"></b>';
    expect(await places(page, 1100, row(`<p columns="auto">${eighty}</p><p>x</p>`))).toEqual(['0 0 80', '104 0 996']);
    expect(await places(page, 1100, row(`<p columns="auto" offset="1">${eighty}</p><p columns="auto">${eighty}</p>`))).toEqual(['94 0 80', '198 0 80']);
    expect(await places(page, 1100, row(`<p columns="auto">${'word '.repeat(400)}</p>`))).toEqual(['0 0 1100']);
    expect(await places(page, 700, row(`<p columns="12 md:auto">${eighty}</p><p>x</p>`))).toEqual(['0 0 700', '0 20 700']);
    expect(await places(page, 800)).toEqual(['0 0 80', '104 0 696']);
    expect(await places(page, 800, row(`<p columns="auto md:6">${eighty}</p>`))).toEqual(split(800, [6]));
    await page.close();
  }, 60_000);

  // Verifies: CMP-row-with-offsets
  test.skipIf(!has)(`${engine}: columns="auto" keeps the width that a field, a list, or an image has by itself, in every design and without one`, async () => {
    const image = '<img alt="" width="80" height="40" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22100%22/%3E"';
    for (const look of LOOKS) {
      const page = await open(look, body(''), engine);
      const widths = (markup: string) => page.evaluate(async (markup) => {
        const box = document.querySelector<HTMLElement>('#box')!;
        box.innerHTML = markup;
        await Promise.all([...box.querySelectorAll('*')].map((e) => (e as Element & { updateComplete?: Promise<unknown> }).updateComplete));
        return [...box.querySelectorAll('[data-id]')].map((e) => Math.round(e.getBoundingClientRect().width));
      }, markup);
      const children = (attributes: string) => ['<h5-field-text label="A"', '<h5-slider label="B"', '<h5-list label="C"', image].map((open) => `${open} data-id ${attributes}>${open.startsWith('<img') ? '' : `</${open.split(' ')[0]!.slice(1)}>`}`);
      // By itself: in a flex container, where nothing stretches it.
      const alone = await widths(`<div style="display: flex; flex-direction: column; align-items: flex-start">${children('').join('')}</div>`);
      expect(alone[0]).toBeGreaterThan(150);
      expect({ look, widths: await widths(children('columns="12 md:auto"').map((child) => row(child)).join('')) }).toEqual({ look, widths: alone });
      await page.close();
    }
  }, 60_000);

  // Verifies: CMP-row-with-offsets
  test.skipIf(!has)(`${engine}: columns and offset have no effect on a dialog and a popover of the browser`, async () => {
    const page = await open('compact', body(row('<dialog columns="6" offset="2">x</dialog><div popover columns="auto" offset="2">x</div><p>x</p>')), engine);
    expect(await places(page)).toEqual(split(1100, [12]));
    expect(await page.evaluate(() => {
      const dialog = document.querySelector('dialog')!, popover = document.querySelector<HTMLElement>('[popover]')!;
      dialog.showModal();
      popover.showPopover();
      return [dialog, popover].map((e) => { const r = e.getBoundingClientRect(); return Math.abs(r.left + r.right - document.documentElement.clientWidth) < 2 && r.width < 200; });
    })).toEqual([true, true]);
    await page.close();
  }, 60_000);
}
