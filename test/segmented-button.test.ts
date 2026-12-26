import { expect, mock, test } from 'bun:test';
import { SegmentedButtonBehavior, type Reaction } from '../components/controls/segmented-button/behavior';

function create(react: (reaction?: Reaction) => void = () => {}) {
  const b = new SegmentedButtonBehavior(react);
  b.configure({ options: ['a', 'b', 'c', 'd'].map((v) => ({ value: v, label: v, group: '', disabled: v === 'a' || v === 'c' })) });
  return b;
}

test('select reports input and change, only when the value changed', () => {
  const react = mock(), b = create(react);
  b.select(1); b.select(1);
  expect(b.state.value).toBe('b');
  expect(react.mock.calls.filter(([r]) => r)).toEqual([['input'], ['change']]);
});

test('disabled segments and a disabled component do not react', () => {
  const b = create();
  b.select(0);
  expect(b.state.value).toBe('');
  b.configure({ disabled: true });
  b.select(1); b.move(1);
  expect(b.state.value).toBe('');
});

test('move skips disabled segments and continues at the other end', () => {
  const b = create();
  b.select(1); b.move(1);
  expect(b.state.value).toBe('d');
  b.move(1);
  expect(b.state.value).toBe('b');
  b.move(-1);
  expect(b.state.value).toBe('d');
});

test('entry: selected segment, otherwise the first selectable one', () => {
  const b = create();
  expect([b.selected, b.entry]).toEqual([-1, 1]);
  b.reset('d');
  expect([b.selected, b.entry]).toEqual([3, 3]);
  b.configure({ options: [] });
  expect(b.entry).toBe(-1);
});
