/**
 * Folding of the breadcrumbs (CMP-breadcrumbs-and-entry-list), without a browser: which parts go
 * into the menu for which widths.
 */
import { expect, test } from 'bun:test';
import { BreadcrumbsBehavior } from '../components/widgets/breadcrumbs/behavior';

const parts = (n: number) => Array.from({ length: n }, (_, i) => ({ label: `p${i}`, value: `p${i}`, href: null, target: '' }));
const fold = (n: number, widths: number[], available: number, more = 30) => {
  const b = new BreadcrumbsBehavior();
  b.configure({ parts: parts(n) });
  return b.fold({ parts: widths, more, available });
};

test('a path that fits folds nothing', () => {
  expect(fold(4, [50, 50, 50, 50], 200)).toEqual([]);
});

test('it folds the fewest parts after the first, those nearest the last stay', () => {
  // The first, the menu and the last two: 50 + 30 + 50 + 50 = 180. With one more part, 230.
  expect(fold(5, [50, 50, 50, 50, 50], 180)).toEqual([1, 2]);
  expect(fold(5, [50, 50, 50, 50, 50], 230)).toEqual([1]);
});

test('the first and the last part always stay, also when even then the path does not fit', () => {
  expect(fold(5, [50, 50, 50, 50, 500], 100)).toEqual([1, 2, 3]);
});

test('fewer than three parts have nothing to fold', () => {
  expect(fold(2, [500, 500], 100)).toEqual([]);
});

test('the last part is the current one and no action; a new path unfolds', () => {
  const b = new BreadcrumbsBehavior();
  b.configure({ parts: parts(3) });
  expect([0, 1, 2, 3].map((i) => b.actionable(i))).toEqual([true, true, false, false]);
  b.fold({ parts: [50, 50, 50], more: 30, available: 100 });
  b.configure({ parts: parts(3) });
  expect(b.state.folded).toEqual([]);
});
