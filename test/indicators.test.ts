import { expect, test } from 'bun:test';
import { BadgeBehavior } from '../components/controls/badge/behavior';
import { TagBehavior } from '../components/controls/tag/behavior';
import { ProgressBehavior } from '../components/controls/progress/behavior';

test('progress: fraction within 0 and 1, null when not known', () => {
  const b = new ProgressBehavior();
  for (const [value, max, fraction] of [[null, 100, null], [NaN, 100, null], [25, 100, .25], [3, 4, .75], [-1, 4, 0], [9, 4, 1], [1, 0, null]] as const) {
    b.configure({ value, max });
    expect(b.fraction).toBe(fraction);
  }
});

test('badge: none, dot, text and shortened numbers', () => {
  const b = new BadgeBehavior();
  for (const [value, size, text] of [[null, 'none', ''], ['', 'small', ''], ['0', 'large', '0'], ['999', 'large', '999'], ['1000', 'large', '999+'], ['New', 'large', 'New']] as const) {
    b.configure({ value });
    expect([b.size, b.text]).toEqual([size, text]);
  }
});

// Verifies: DSGN-tones-by-meaning
test('tag: a dot for a known tone only, a pulse for an active dot only', () => {
  const b = new TagBehavior();
  for (const [tone, active, variant, dot, pulsing] of [
    [null, false, 'plain', false, false], [null, true, 'plain', false, false], ['success', false, 'success', true, false],
    ['warning', true, 'warning', true, true], ['red', true, 'plain', false, false], ['toString', false, 'plain', false, false],
  ] as const) {
    b.configure({ tone, active });
    expect([b.variant, b.dot, b.pulsing]).toEqual([variant, dot, pulsing]);
  }
});
