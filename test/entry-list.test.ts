/**
 * The keyboard and the focus of the entry list (CMP-entry-list-and-breadcrumbs), without a
 * browser.
 */
import { expect, test } from 'bun:test';
import { EntryListBehavior, depth, readCurrent } from '../components/widgets/entry-list/behavior';

test('the arrow keys move one entry, Home and End to the first and the last, without wrapping', () => {
  const b = new EntryListBehavior();
  expect(['ArrowDown', 'ArrowUp', 'Home', 'End'].map((k) => b.move(k, 1, 4))).toEqual([2, 0, 0, 3]);
  expect([b.move('ArrowDown', 3, 4), b.move('ArrowUp', 0, 4)]).toEqual([3, 0]);
  expect([b.move('ArrowRight', 1, 4), b.move('ArrowDown', 0, 0)]).toEqual([-1, -1]);
});

test('the focus goes back to the entry with the same value, else to the one in its place, else to the last', () => {
  const b = new EntryListBehavior();
  expect(b.restore(['a', 'b'])).toBe(-1);
  b.place = { value: 'b', index: 1 };
  expect(b.restore(['x', 'y', 'b'])).toBe(2);
  expect(b.restore(['a', 'c', 'd'])).toBe(1);
  expect(b.restore(['a'])).toBe(0);
  expect(b.restore([])).toBe(-1);
  b.place = { value: '', index: 1 };
  expect(b.restore(['', '', ''])).toBe(1);
});

test('current is false, true or a token of aria-current, as location for the heading in view (#53)', () => {
  expect([null, 'false', '', 'true', 'location', 'page'].map(readCurrent)).toEqual([false, false, true, true, 'location', 'page']);
});

test('a level is a whole number from 1 to 6, or none (#53)', () => {
  expect([null, undefined, 0, 1, 2.4, 6, 9, Number.NaN].map(depth)).toEqual([null, null, 1, 1, 2, 6, 6, null]);
});

// Verifies: CMP-entry-list-and-breadcrumbs
test('with roving, the stop is the place focused last, else the current place, else the first; an entry marked current with the focus outside takes it', () => {
  const b = new EntryListBehavior();
  const at = (keys: string, current = '') => keys.split('').map((key) => ({ key, current: key === current }));
  expect(b.rove([], null, false)).toBe(-1);
  expect(b.rove(at('abc'), null, false)).toBe(0);
  expect(b.rove(at('abc', 'b'), 'b', false)).toBe(1);
  // The focus moves the stop, and it stays there, also when the list is drawn again.
  b.stop = 'c';
  expect(b.rove(at('abc', 'b'), 'b', false)).toBe(2);
  expect(b.rove(at('xbc', 'b'), 'b', false)).toBe(2);
  // Another entry marked current with the focus inside: the stop stays with the focus.
  expect(b.rove(at('abc', 'a'), 'a', true)).toBe(2);
  // With the focus outside, it takes the stop, also as the place that holds it, such as a folded
  // group; folding and unfolding change the place, not the entry, and leave the stop.
  expect(b.rove(at('gbc', 'g'), 'b', false)).toBe(0);
  b.stop = 'g';
  expect(b.rove(at('gbc', 'b'), 'b', false)).toBe(0);
  // The stop gone: the current place, else the first, chosen anew each time.
  expect(b.rove(at('xyz', 'y'), 'b', false)).toBe(1);
  expect(b.rove(at('wxyz'), null, false)).toBe(0);
});
