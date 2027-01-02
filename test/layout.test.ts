import { expect, test } from 'bun:test';
import { LayoutRegistry, emptyRule, layoutRules, type LayoutManager } from '../components/shared/layout';
import { cssLength } from '../components/shared/length';
import { anchor, anchorsOf } from '../components/shared/layouts/anchor';
import { column } from '../components/shared/layouts/column';

const FILL = { top: '0px', right: '0px', bottom: '0px', left: '0px' };

// Verifies: CMP-anchor-layout-with-size
test('anchors: fill, or a list of sides, each alone or with a distance', () => {
  expect(anchorsOf({})).toEqual(FILL);
  expect(anchorsOf({ anchors: null, top: null })).toEqual(FILL);
  expect(anchorsOf({ anchors: 'fill' })).toEqual(FILL);
  expect(anchorsOf({ anchors: 'top right' })).toEqual({ top: '0px', right: '0px' });
  expect(anchorsOf({ anchors: '  top:16\n right:2rem ' })).toEqual({ top: '16px', right: '2rem' });
});

// Verifies: CMP-anchor-layout-with-size
test('anchors: an attribute of its own does the same as the side in anchors, and wins', () => {
  expect(anchorsOf({ top: '16', right: '10%' })).toEqual({ top: '16px', right: '10%' });
  expect(anchorsOf({ bottom: '' })).toEqual({ bottom: '0px' });
  expect(anchorsOf({ anchors: 'top:8 left', top: '16' })).toEqual({ top: '16px', left: '0px' });
  expect(anchorsOf({ anchors: 'fill', top: '56' })).toEqual({ ...FILL, top: '56px' });
});

// Verifies: CMP-anchor-layout-with-size
test('anchors: a distance is a number or a CSS length or percentage, also negative', () => {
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
test('anchors: a calculation stands in anchors without spaces, or with them in parentheses, and in an attribute of its own', () => {
  expect(anchorsOf({ anchors: 'left:10%+5px top' })).toEqual({ left: 'calc(10% + 5px)', top: '0px' });
  expect(anchorsOf({ anchors: 'left:calc(10% + (5px * 2)) top:4' })).toEqual({ left: 'calc(10% + (5px * 2))', top: '4px' });
  expect(anchorsOf({ left: '10% + 5px' })).toEqual({ left: 'calc(10% + 5px)' });
  // Not closed: this distance is ignored, the other side counts.
  expect(anchorsOf({ anchors: 'left:calc(10% right:4' })).toEqual({ left: '0px', right: '4px' });
  expect(anchorsOf({ anchors: 'left:calc(10% + 5px) top:(3' })).toEqual({ left: 'calc(10% + 5px)', top: '0px' });
  expect(anchorsOf({ anchors: 'top:(3 right:16 left:calc(10% + 5px)' })).toEqual({ top: '0px', right: '16px', left: 'calc(10% + 5px)' });
  expect(anchorsOf({ anchors: 'left:8', left: '2px*3px' })).toEqual({ left: '8px' });
});

// Verifies: CMP-anchor-layout-with-size
test('anchors: what is no side or no distance is ignored, the rest counts, and no side at all fills', () => {
  expect(anchorsOf({ anchors: 'top middle:4 right:16' })).toEqual({ top: '0px', right: '16px' });
  expect(anchorsOf({ anchors: 'middle' })).toEqual(FILL);
  expect(anchorsOf({ anchors: '' })).toEqual(FILL);
  for (const text of ['wide', '4 px', '16pxx', '1.', '4px; color: red', '4:5', '10deg', 'NaN']) {
    expect({ text, anchors: anchorsOf({ left: text }) }).toEqual({ text, anchors: { left: '0px' } });
  }
  expect(anchorsOf({ anchors: 'top:x left:4' })).toEqual({ top: '0px', left: '4px' });
  expect(anchorsOf({ anchors: 'top:16', top: 'x' })).toEqual({ top: '16px' });
});

// Verifies: CMP-anchor-layout-with-size
test('anchor: per axis an item is stretched, at a side, or at the start', () => {
  const place = (anchors: string) => anchor.place({ anchors });
  expect(place('left:4 right top:8')).toBe('left: 4px; right: 0px; width: calc(100% - 4px - 0px); top: 8px; bottom: auto;');
  expect(place('right')).toBe('left: auto; right: 0px; top: 0;');
  expect(place('bottom:10%')).toBe('inset-inline-start: 0; top: auto; bottom: 10%;');
});

// Verifies: CMP-layout-on-any-element
test('the rules of a layout find a child by its attributes, one rule for the same ones, whatever the page writes into them', () => {
  const manager: LayoutManager = { name: 'x', attributes: ['a', 'b'], area: () => 'AREA', item: 'ITEM', place: ({ a }) => `at: ${a === null ? 'none' : 'some'}` };
  expect(layoutRules(manager, '.on', [{ a: '1', b: null }, { a: '1', b: null }, { a: null, b: null }]).split('\n')).toEqual([
    '.on { AREA }', '.on ::slotted(*) { ITEM }',
    '.on ::slotted([a="1"]:not([b])) { at: some }', '.on ::slotted(:not([a]):not([b])) { at: none }',
  ]);
  expect(layoutRules(manager, '.on', [{ a: '"]) {} * { \\\n', b: null }])).toContain('[a="\\22 ]) {} * { \\5c \\a "]');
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
test('column: an item and the element have the height they name: a number, a length, a percentage or a calculation, no negative and no wrong one', () => {
  for (const of of [column.place, column.host!]) {
    for (const [text, css] of Object.entries({ '80': 'height: 80px;', '2rem': 'height: 2rem;', '50%-8px': 'height: calc(50% - 8px);', '0': 'height: 0px;' })) {
      expect({ text, css: of({ height: text }) }).toEqual({ text, css });
    }
    for (const text of [null, '', '-8', '-10%', '2-5', 'auto', 'x', '4px; color: red']) expect({ text, css: of({ height: text }) }).toEqual({ text, css: '' });
  }
  expect(column.attributes).toEqual(['height']);
});

// Verifies: CMP-column-layout-by-attribute
test('column: the gap is 0 without a value or with a wrong one, and a percentage of it is one of the height of the column', () => {
  const gap = (text: string | null, base = 0) => /; gap: (.*?); /.exec(column.area({ gap: text }, base, false))![1];
  for (const text of [null, '', '-8', 'x']) expect({ text, gap: gap(text, 200) }).toEqual({ text, gap: '0px' });
  expect(gap('8')).toBe('8px');
  expect(gap('1rem')).toBe('1rem');
  expect(gap('10%', 200)).toBe('20px');
  expect(gap('1e1%+2.5%-4px', 200)).toBe('calc((20px + 5px) - 4px)');
  expect(gap('10%')).toBe('0px');
});

// Verifies: CMP-column-layout-by-attribute
test('the rule for children without a height names their positions, and takes back the gap', () => {
  expect(emptyRule(column, '.on', [], { gap: '8' }, 0)).toBe('');
  expect(emptyRule(column, '.on', [1, 3], { gap: '8' }, 0)).toBe('\n.on ::slotted(:nth-child(1)), .on ::slotted(:nth-child(3)) { margin: calc(-1 * max(0px, 8px)) 0 0 !important; }');
  expect(emptyRule(anchor, '.on', [1], {}, 0)).toBe('');
});
