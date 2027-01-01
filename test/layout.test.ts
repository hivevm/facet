import { expect, test } from 'bun:test';
import { LayoutRegistry, layoutRules, type LayoutManager } from '../components/shared/layout';
import { anchor, anchorsOf } from '../components/shared/layouts/anchor';

const FILL = { top: '0px', right: '0px', bottom: '0px', left: '0px' };

// Verifies: CMP-anchor-layout-with-calc
test('anchors: fill, or a list of sides, each alone or with a distance', () => {
  expect(anchorsOf({})).toEqual(FILL);
  expect(anchorsOf({ anchors: null, top: null })).toEqual(FILL);
  expect(anchorsOf({ anchors: 'fill' })).toEqual(FILL);
  expect(anchorsOf({ anchors: 'top right' })).toEqual({ top: '0px', right: '0px' });
  expect(anchorsOf({ anchors: '  top:16\n right:2rem ' })).toEqual({ top: '16px', right: '2rem' });
});

// Verifies: CMP-anchor-layout-with-calc
test('anchors: an attribute of its own does the same as the side in anchors, and wins', () => {
  expect(anchorsOf({ top: '16', right: '10%' })).toEqual({ top: '16px', right: '10%' });
  expect(anchorsOf({ bottom: '' })).toEqual({ bottom: '0px' });
  expect(anchorsOf({ anchors: 'top:8 left', top: '16' })).toEqual({ top: '16px', left: '0px' });
  expect(anchorsOf({ anchors: 'fill', top: '56' })).toEqual({ ...FILL, top: '56px' });
});

// Verifies: CMP-anchor-layout-with-calc
test('anchors: a distance is a number or a CSS length or percentage, also negative', () => {
  for (const [text, css] of Object.entries({ '0': '0px', '-8': '-8px', '+4': '+4px', '1.5': '1.5px', '.5em': '.5em', '1e1px': '1e1px', '10%': '10%', '5dvh': '5dvh', '2cqmin': '2cqmin', '3Q': '3Q', '1rlh': '1rlh', '12PX': '12PX' })) {
    expect({ text, css: anchorsOf({ top: text }).top }).toEqual({ text, css });
  }
});

// Verifies: CMP-anchor-layout-with-calc
test('anchors: what is no side or no distance is ignored, the rest counts, and no side at all fills', () => {
  expect(anchorsOf({ anchors: 'top middle:4 right:16' })).toEqual({ top: '0px', right: '16px' });
  expect(anchorsOf({ anchors: 'middle' })).toEqual(FILL);
  expect(anchorsOf({ anchors: '' })).toEqual(FILL);
  for (const text of ['wide', '4 px', '16pxx', '1.', 'calc(1px)', '4px; color: red', '4:5', '10deg', 'NaN']) {
    expect({ text, anchors: anchorsOf({ left: text }) }).toEqual({ text, anchors: { left: '0px' } });
  }
  expect(anchorsOf({ anchors: 'top:x left:4' })).toEqual({ top: '0px', left: '4px' });
  expect(anchorsOf({ anchors: 'top:16', top: 'x' })).toEqual({ top: '16px' });
});

// Verifies: CMP-anchor-layout-with-calc
test('anchor: per axis an item is stretched, at a side, or at the start', () => {
  const place = (anchors: string) => anchor.place({ anchors });
  expect(place('left:4 right top:8')).toBe('left: 4px; right: 0px; width: calc(100% - 4px - 0px); top: 8px;');
  expect(place('right')).toBe('right: 0px; top: 0;');
  expect(place('bottom:10%')).toBe('inset-inline-start: 0; bottom: 10%;');
});

// Verifies: CMP-layout-managers
test('the rules of a layout find a child by its attributes, one rule for the same ones, whatever the page writes into them', () => {
  const manager: LayoutManager = { name: 'x', attributes: ['a', 'b'], area: 'AREA', item: 'ITEM', place: ({ a }) => `at: ${a === null ? 'none' : 'some'}` };
  expect(layoutRules(manager, '.on', [{ a: '1', b: null }, { a: '1', b: null }, { a: null, b: null }]).split('\n')).toEqual([
    '.on { AREA }', '.on ::slotted(*) { ITEM }',
    '.on ::slotted([a="1"]:not([b])) { at: some }', '.on ::slotted(:not([a]):not([b])) { at: none }',
  ]);
  expect(layoutRules(manager, '.on', [{ a: '"]) {} * { \\\n', b: null }])).toContain('[a="\\22 ]) {} * { \\5c \\a "]');
});

// Verifies: CMP-layout-managers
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
