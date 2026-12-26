import { expect, mock, test } from 'bun:test';
import { TabsBehavior } from '../components/containers/tabs/behavior';

const options = ['a', 'b', 'c', 'd'].map((value) => ({ value, label: value, group: '', disabled: value === 'a' }));

test('one tab is always selected, without an event', () => {
  const react = mock(), b = new TabsBehavior(react);
  b.configure({ value: 'c' });
  expect(b.state.value).toBe('c');
  b.configure({ options });
  expect(b.state.value).toBe('c');
  b.configure({ value: 'x' });
  expect(b.state.value).toBe('b');
  b.configure({ options: options.slice(2) });
  expect(b.state.value).toBe('c');
  expect(react.mock.calls.flat().filter(Boolean)).toEqual([]);
});

test('move continues at the other end, Infinity leads to the ends', () => {
  const b = new TabsBehavior();
  b.configure({ options });
  b.move(-1); expect(b.state.value).toBe('d');
  b.move(-Infinity); expect(b.state.value).toBe('b');
  b.move(Infinity); expect(b.state.value).toBe('d');
  b.move(1); expect(b.state.value).toBe('b');
});
