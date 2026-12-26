import { expect, mock, test } from 'bun:test';
import { ListBoxBehavior } from '../components/views/list/behavior';

const item = (label: string, disabled = false) => ({ value: label.toLowerCase(), label, supporting: '', group: '', disabled });
function create(multiple = false) {
  const react = mock(), b = new ListBoxBehavior(react);
  b.configure({ multiple, options: [item('Apple', true), item('Banana'), item('Blueberry'), item('Cherry', true), item('Mango')] });
  return { b, events: () => react.mock.calls.flat().filter(Boolean) };
}
const active = (b: ListBoxBehavior) => b.state.options[b.state.active]?.label;

test('is always open, starts at the selected option, otherwise at the first selectable one', () => {
  const { b } = create();
  expect([b.state.open, active(b)]).toEqual([true, 'Banana']);
  const other = new ListBoxBehavior();
  other.configure({ values: ['mango'], options: create().b.state.options });
  expect(active(other)).toBe('Mango');
});

test('single: select replaces the value, reports input and change only when it changed', () => {
  const { b, events } = create();
  b.select(1); b.select(4); b.select(4);
  expect([b.state.values, b.value]).toEqual([['mango'], 'mango']);
  expect(events()).toEqual(['input', 'change', 'input', 'change']);
});

test('single: keeps at most one value', () => {
  const { b } = create();
  b.configure({ values: ['banana', 'mango'] });
  expect(b.state.values).toEqual(['banana']);
});

test('multiple: select toggles, keeps the order of the options, values without an option stay at the end', () => {
  const { b, events } = create(true);
  b.configure({ values: ['x'] });
  b.select(4); b.select(1);
  expect(b.state.values).toEqual(['banana', 'mango', 'x']);
  b.select(4);
  expect([b.state.values, b.selected]).toEqual([['banana', 'x'], [1]]);
  expect(events()).toEqual(['input', 'change', 'input', 'change', 'input', 'change']);
});

test('move and search skip disabled options, select takes the active one', () => {
  const { b } = create();
  b.move(Infinity);
  expect(active(b)).toBe('Mango');
  b.move(-1);
  expect(active(b)).toBe('Blueberry');
  b.search('m', 0);
  b.select();
  expect(b.value).toBe('mango');
  b.select(0); b.select(3);
  expect(b.value).toBe('mango');
});

test('required: shown after a selection or after leaving, own error first, reset clears', () => {
  const { b } = create(true);
  b.configure({ required: true });
  expect([b.problem, b.state.error]).toEqual([{ code: 'required' }, null]);
  b.commit();
  expect(b.state.error).toEqual({ code: 'required' });
  b.select(1);
  expect(b.state.error).toBeNull();
  b.configure({ customError: 'Not today' });
  expect(b.state.error).toEqual({ code: 'custom', message: 'Not today' });
  b.configure({ customError: '' });
  b.reset(['mango']);
  expect(b.state).toMatchObject({ values: ['mango'], error: null, touched: false });
});

test('disabled or without options: does not react, opens again when there is something to choose', () => {
  const { b, events } = create();
  b.configure({ disabled: true });
  b.select(1); b.move(1);
  expect([b.state.open, b.state.values, events()]).toEqual([false, [], []]);
  b.configure({ disabled: false });
  expect([b.state.open, active(b)]).toEqual([true, 'Banana']);
  const empty = new ListBoxBehavior();
  empty.configure({ options: [] });
  expect(empty.state.open).toBe(false);
});
