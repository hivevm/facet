import { expect, mock, test } from 'bun:test';
import { CheckboxGroupBehavior } from '../components/controls/checkbox-group/behavior';

function create() {
  const react = mock(), b = new CheckboxGroupBehavior(react);
  b.configure({ options: ['a', 'b', 'c'].map((v) => ({ value: v, label: v, group: '', disabled: v === 'c' })) });
  return { b, events: () => react.mock.calls.flat().filter(Boolean) };
}

test('toggle checks and unchecks, keeps the order of the options, reports input and change every time', () => {
  const { b, events } = create();
  b.toggle(1); b.toggle(0);
  expect(b.state.value).toEqual(['a', 'b']);
  b.toggle(1);
  expect(b.state.value).toEqual(['a']);
  expect(events()).toEqual(['input', 'change', 'input', 'change', 'input', 'change']);
});

test('disabled options and a disabled group do not react', () => {
  const { b, events } = create();
  b.toggle(2);
  b.configure({ disabled: true });
  b.toggle(0);
  expect([b.state.value, events()]).toEqual([[], []]);
});

test('values without an option stay at the end, but do not count as checked', () => {
  const { b } = create();
  b.configure({ value: ['x', 'b', 'b'], required: true });
  expect(b.state.value).toEqual(['x', 'b']);
  expect(b.selected).toEqual([1]);
  b.toggle(0);
  expect(b.state.value).toEqual(['a', 'b', 'x']);
  b.configure({ value: ['x'] });
  expect(b.problem).toEqual({ code: 'required' });
});

test('required: at least one, shown after the first toggle or after leaving, own error first, reset clears', () => {
  const { b } = create();
  b.configure({ required: true });
  expect([b.problem, b.state.error]).toEqual([{ code: 'required' }, null]);
  b.commit();
  expect(b.state.error).toEqual({ code: 'required' });
  b.toggle(0);
  expect(b.state.error).toBeNull();
  b.toggle(0);
  expect(b.state.error).toEqual({ code: 'required' });
  b.configure({ customError: 'Pick another' });
  expect(b.state.error).toEqual({ code: 'custom', message: 'Pick another' });
  b.configure({ customError: '' });
  b.reset(['b']);
  expect(b.state).toMatchObject({ value: ['b'], error: null, touched: false });
});
