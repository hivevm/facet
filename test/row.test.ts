/** What the row reads from its attribute `gap`, without a browser. */
import { expect, test } from 'bun:test';
import { RowBehavior } from '../components/layouts/row/behavior';

// Verifies: CMP-row-with-columns-attribute
test('gap is a length that is not negative; a number means pixels, and a wrong value is ignored', () => {
  const row = new RowBehavior(), gap = (value: string | null) => { row.configure({ gap: value }); return row.lineGap; };
  expect(['8', '1.5rem', '0', '1rem + 4px'].map(gap)).toEqual(['8px', '1.5rem', '0px', 'calc(1rem + 4px)']);
  expect([null, '', '-8', '10%', '10% + 4px', 'wide', '8px; color: red'].map(gap)).toEqual(['', '', '', '', '', '', '']);
});
