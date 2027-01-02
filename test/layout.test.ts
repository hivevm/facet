import { expect, test } from 'bun:test';
import { LayoutRegistry, pageRules, slottedRules, type LayoutManager } from '../components/shared/layout';
import { cssLength } from '../components/shared/length';
import { anchor, anchorsOf } from '../components/shared/layouts/anchor';
import { column } from '../components/shared/layouts/column';

const FILL = { top: '0px', right: '0px', bottom: '0px', left: '0px' };

// Verifies: CMP-anchor-layout-with-size
test('anchor: fill, or a list of sides, each alone or with a distance', () => {
  expect(anchorsOf({})).toEqual(FILL);
  expect(anchorsOf({ anchor: null, top: null })).toEqual(FILL);
  expect(anchorsOf({ anchor: 'fill' })).toEqual(FILL);
  expect(anchorsOf({ anchor: 'top right' })).toEqual({ top: '0px', right: '0px' });
  expect(anchorsOf({ anchor: '  top:16\n right:2rem ' })).toEqual({ top: '16px', right: '2rem' });
});

// Verifies: CMP-anchor-layout-with-size
test('anchor: an attribute of its own does the same as the side in anchor, and wins', () => {
  expect(anchorsOf({ top: '16', right: '10%' })).toEqual({ top: '16px', right: '10%' });
  expect(anchorsOf({ bottom: '' })).toEqual({ bottom: '0px' });
  expect(anchorsOf({ anchor: 'top:8 left', top: '16' })).toEqual({ top: '16px', left: '0px' });
  expect(anchorsOf({ anchor: 'fill', top: '56' })).toEqual({ ...FILL, top: '56px' });
});

// Verifies: CMP-anchor-layout-with-size
test('anchor: a distance is a number or a CSS length or percentage, also negative', () => {
  for (const [text, css] of Object.entries({ '0': '0px', '-8': '-8px', '+4': '4px', '1.5': '1.5px', '.5em': '.5em', '1e1': '10px', '1e1px': '1e1px', '10%': '10%', '5dvh': '5dvh', '2cqmin': '2cqmin', '3Q': '3Q', '1rlh': '1rlh', '12PX': '12PX' })) {
    expect({ text, css: anchorsOf({ top: text }).top }).toEqual({ text, css });
  }
});

// Verifies: CMP-anchor-layout-with-size
test('a distance may be calculated: with or without calc and spaces, a number alone means pixels, one that multiplies or divides is plain', () => {
  for (const [text, css] of Object.entries({
    '10%+5px': 'calc(10% + 5px)', '10% + 5px': 'calc(10% + 5px)', 'calc(10% + 5px)': 'calc(10% + 5px)', '(10%+5px)': 'calc(10% + 5px)', 'CALC(1px)': '1px',
    '10%-5': 'calc(10% - 5px)', '10%+-5px': 'calc(10% + -5px)', '10%+2*4': 'calc(10% + 8px)', '5+3': '8px', '10/4': '2.5px',
    '50%-2rem/2': 'calc(50% - (2rem / 2))', '(50%-10px)*2': 'calc((50% - 10px) * 2)', '2*(1rem+4)': 'calc(2 * (1rem + 4px))', '1rem*(1+1)': 'calc(1rem * 2)',
    '10px-2px-3px': 'calc((10px - 2px) - 3px)', 'calc(100% - calc(1em + 1px))': 'calc(100% - (1em + 1px))', '1em+1e1px': 'calc(1em + 1e1px)',
  })) expect({ text, css: cssLength(text) }).toEqual({ text, css });
  for (const text of ['', '2px*3px', '4/2px', '1px/0', '5px/(1-1)', '10%+', '+', '()', 'calc', 'calc(1px', '1px)', '10%5px', '1px 2px', 'min(1px,2px)', 'var(--x)', '1px+x', '1px;top:0', '-(1px)', '1e999', '1e999+10%', '1e999*0+10%', '1e200*1e200*1px']) {
    expect({ text, css: cssLength(text) }).toEqual({ text, css: undefined });
  }
});

// Verifies: CMP-anchor-layout-with-size
test('anchor: a calculation stands in anchor without spaces, or with them in parentheses, and in an attribute of its own', () => {
  expect(anchorsOf({ anchor: 'left:10%+5px top' })).toEqual({ left: 'calc(10% + 5px)', top: '0px' });
  expect(anchorsOf({ anchor: 'left:calc(10% + (5px * 2)) top:4' })).toEqual({ left: 'calc(10% + (5px * 2))', top: '4px' });
  expect(anchorsOf({ left: '10% + 5px' })).toEqual({ left: 'calc(10% + 5px)' });
  // Not closed: this distance is ignored, the other side counts.
  expect(anchorsOf({ anchor: 'left:calc(10% right:4' })).toEqual({ left: '0px', right: '4px' });
  expect(anchorsOf({ anchor: 'left:calc(10% + 5px) top:(3' })).toEqual({ left: 'calc(10% + 5px)', top: '0px' });
  expect(anchorsOf({ anchor: 'top:(3 right:16 left:calc(10% + 5px)' })).toEqual({ top: '0px', right: '16px', left: 'calc(10% + 5px)' });
  expect(anchorsOf({ anchor: 'left:8', left: '2px*3px' })).toEqual({ left: '8px' });
});

// Verifies: CMP-anchor-layout-with-size
test('anchor: what is no side or no distance is ignored, the rest counts, and no side at all fills', () => {
  expect(anchorsOf({ anchor: 'top middle:4 right:16' })).toEqual({ top: '0px', right: '16px' });
  expect(anchorsOf({ anchor: 'middle' })).toEqual(FILL);
  expect(anchorsOf({ anchor: '' })).toEqual(FILL);
  for (const text of ['wide', '4 px', '16pxx', '1.', '4px; color: red', '4:5', '10deg', 'NaN']) {
    expect({ text, anchors: anchorsOf({ left: text }) }).toEqual({ text, anchors: { left: '0px' } });
  }
  expect(anchorsOf({ anchor: 'top:x left:4' })).toEqual({ top: '0px', left: '4px' });
  expect(anchorsOf({ anchor: 'top:16', top: 'x' })).toEqual({ top: '16px' });
});

// Verifies: CMP-anchor-layout-with-size
test('anchor: per axis an item is stretched, at a side, or at the start', () => {
  const place = (sides: string) => anchor.place({ anchor: sides });
  expect(place('left:4 right top:8')).toBe('left: 4px; right: 0px; width: calc(100% - 4px - 0px); top: 8px; bottom: auto;');
  expect(place('right')).toBe('left: auto; right: 0px; top: 0;');
  expect(place('bottom:10%')).toBe('inset-inline-start: 0; top: auto; bottom: 10%;');
});

// Verifies: CMP-anchor-layout-with-size
test('anchor: width and height set the size in their axis and leave the sides, a wrong or negative one has no effect', () => {
  expect(anchor.place({ width: '200' })).toBe('left: 0px; right: auto; width: 200px; top: 0px; bottom: 0px; height: calc(100% - 0px - 0px);');
  expect(anchor.place({ anchor: 'right bottom', width: '50%-8', height: '2rem' })).toBe('left: auto; right: 0px; width: calc(50% - 8px); top: auto; bottom: 0px; height: 2rem;');
  expect(anchor.place({ anchor: 'top:4 bottom:4 left', height: '10' })).toBe('left: 0px; right: auto; top: 4px; bottom: auto; height: 10px;');
  for (const wrong of ['-5', 'wide', '']) expect({ wrong, css: anchor.place({ anchor: 'top left', width: wrong }) }).toEqual({ wrong, css: anchor.place({ anchor: 'top left' }) });
  expect(anchor.attributes).toEqual(['anchor', 'top', 'right', 'bottom', 'left', 'width', 'height']);
});

const X: LayoutManager = { name: 'x', attributes: ['a', 'b'], container: ['c'], area: ({ c }) => `AREA ${c ?? '-'}`, item: 'ITEM', place: ({ a }) => `at: ${a === null ? 'none' : 'some'}` };

// Verifies: CMP-layout-on-any-element
test('the rules of a layout find a child by its attributes, one rule for the same ones, whatever the page writes into them', () => {
  expect(slottedRules(X, '.on', [{ a: '1', b: null }, { a: '1', b: null }, { a: null, b: null }]).split('\n')).toEqual([
    '.on { position: relative; margin: 0px 0px; padding: 0px 0px; AREA -  }', '.on ::slotted(:not(dialog, [popover])) { ITEM }',
    '.on ::slotted(:not(dialog, [popover])[a="1"]:not([b])) { at: some }', '.on ::slotted(:not(dialog, [popover]):not([a]):not([b])) { at: none }',
  ]);
  expect(slottedRules(X, '.on', [{ a: '"]) {} * { \\\n', b: null }])).toContain('[a="\\22 ]) {} * { \\5c \\a "]');
});

// Verifies: CMP-layout-on-any-element
test('the rules for the page lie in the layer facet-layout, and find a container by its layout and its attributes', () => {
  const css = pageRules([{ manager: X, containers: [{ c: '1' }, { c: '1' }, { c: null }], placements: [{ a: '1', b: '2' }] }]);
  expect(css).toStartWith('@layer facet-layout {');
  expect(css.split('\n').filter((line) => line.includes('"x"'))).toEqual([
    '[data-facet-layout="x"]:not([hidden], dialog:not([open]), [popover]:not(:popover-open))[c="1"] { AREA 1  }', '[data-facet-layout="x"]:not([hidden], dialog:not([open]), [popover]:not(:popover-open)):not([c]) { AREA -  }',
    '[data-facet-layout="x"] > :not(dialog, [popover]) { ITEM }', '[data-facet-layout="x"] > :not(dialog, [popover])[a="1"][b="2"] { at: some }',
  ]);
});

// Verifies: CMP-layout-on-any-element
test('a layout manager is unknown until it is added, and who waits is told', () => {
  const registry = new LayoutRegistry();
  let told = 0;
  const stop = registry.onAdd(() => { told++; });
  expect(registry.get('anchor')).toBeUndefined();
  registry.add(anchor);
  expect(registry.get('anchor')).toBe(anchor);
  stop();
  registry.add(anchor);
  expect(told).toBe(1);
});

// Verifies: CMP-column-layout-by-attribute
test('column: an item and a container have the height they name: a number, a length, a percentage or a calculation, no negative and no wrong one', () => {
  for (const [text, css] of Object.entries({ '80': 'height: 80px;', '2rem': 'height: 2rem;', '50%-8px': 'height: calc(50% - 8px);', '0': 'height: 0px;' })) {
    expect({ text, item: column.place({ height: text }), own: column.size!({ height: text }) }).toEqual({ text, item: css, own: `box-sizing: border-box; ${css}` });
  }
  for (const text of [null, '', '-8', '-10%', '2-5', 'auto', 'x', '4px; color: red']) {
    expect({ text, item: column.place({ height: text }), own: column.size!({ height: text }) }).toEqual({ text, item: '', own: '' });
  }
  expect(column.attributes).toEqual(['height']);
});

// Verifies: CMP-column-layout-by-attribute
test('column: the gap is a number, a length, a percentage or a calculation, and 0 without a value or with a wrong one', () => {
  const gap = (text: string | null) => /; gap: (.*?); /.exec(column.area({ gap: text }))![1];
  for (const text of [null, '', '-8', 'x']) expect({ text, gap: gap(text) }).toEqual({ text, gap: '0px' });
  for (const [text, css] of Object.entries({ '8': '8px', '1rem': '1rem', '10%': '10%', '10%-4px': 'calc(10% - 4px)' })) expect({ text, gap: gap(text) }).toEqual({ text, gap: css });
});
