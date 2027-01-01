import { expect, mock, test } from 'bun:test';
import { SelectBehavior, type Reaction } from '../components/controls/select/behavior';

const option = (label: string, disabled = false) => ({ value: label.toLowerCase(), label, group: '', disabled });
function create(react: (reaction?: Reaction) => void = () => {}) {
  const b = new SelectBehavior(react);
  b.configure({ options: [option('Apple', true), option('Banana'), option('Blueberry'), option('Cherry', true), option('Mango')] });
  return b;
}
const active = (b: SelectBehavior) => b.state.options[b.state.active]?.label;

test('select reports input and change once, and only when the value changed', () => {
  const react = mock(), b = create(react);
  b.open(); b.select(2);
  expect(b.state).toMatchObject({ value: 'blueberry', open: false, active: -1 });
  b.open(); b.select();
  expect(react.mock.calls.filter(([r]) => r)).toEqual([['input'], ['change']]);
});

test('opens at the selected option, otherwise at the first selectable one', () => {
  const b = create();
  expect(b.selected).toBe(-1);
  b.open();
  expect(active(b)).toBe('Banana');
  b.close();
  b.configure({ value: 'mango' });
  b.open();
  expect(active(b)).toBe('Mango');
});

test('move skips disabled options and stops at both ends', () => {
  const b = create();
  b.open(); b.move(2);
  expect(active(b)).toBe('Mango');
  b.move(1);
  expect(active(b)).toBe('Mango');
  b.move(-Infinity);
  expect(active(b)).toBe('Banana');
});

test('disabled options cannot be selected, the menu stays open', () => {
  const b = create();
  b.open(); b.select(0);
  expect(b.state).toMatchObject({ value: '', open: true });
});

test('close and commit keep the value', () => {
  const b = create();
  b.open(); b.move(1); b.close();
  expect(b.state.value).toBe('');
  b.open(); b.move(1); b.commit();
  expect(b.state).toMatchObject({ value: '', open: false });
});

test('search: several characters, repeated character, pause', () => {
  const b = create();
  b.search('b', 0); b.search('l', 100);
  expect(active(b)).toBe('Blueberry');
  b.search('m', 1000);
  expect(active(b)).toBe('Mango');
  b.search('b', 2000);
  expect(active(b)).toBe('Banana');
  b.search('b', 2100);
  expect(active(b)).toBe('Blueberry');
  b.search('b', 2200);
  expect(active(b)).toBe('Banana');
  b.search('c', 5000);
  expect(active(b)).toBe('Banana');
  expect([b.searching(5100), b.searching(6000)]).toEqual([true, false]);
});

test('disabled or without options: does not open, closes when it becomes so', () => {
  const b = create();
  b.open(); b.configure({ disabled: true });
  expect(b.state.open).toBe(false);
  b.open(); b.search('b'); b.select(1);
  expect(b.state).toMatchObject({ open: false, value: '' });
  const empty = new SelectBehavior();
  empty.open();
  expect(empty.state.open).toBe(false);
});

test('errors: required only after commit, own error first, reset clears', () => {
  const b = create();
  b.configure({ required: true });
  expect([b.problem, b.state.error]).toEqual([{ code: 'required' }, null]);
  b.commit();
  expect(b.state.error).toEqual({ code: 'required' });
  b.configure({ customError: 'Sold out' });
  expect(b.state.error).toEqual({ code: 'custom', message: 'Sold out' });
  b.configure({ customError: '' }); b.select(1);
  expect(b.state.error).toBeNull();
  b.reset('');
  expect(b.state).toMatchObject({ value: '', error: null });
});

test('multiple: select toggles, keeps the menu open and the order of the options, reports every change', () => {
  const react = mock(), b = create(react);
  b.configure({ multiple: true });
  b.open(); b.select(4); b.select(1);
  expect(b.state).toMatchObject({ values: ['banana', 'mango'], value: 'banana', open: true, active: 1 });
  expect(b.isSelected(4)).toBe(true);
  b.select(4);
  expect(b.state.values).toEqual(['banana']);
  expect(react.mock.calls.flat().filter(Boolean)).toEqual(['input', 'change', 'input', 'change', 'input', 'change']);
  b.select(0);
  expect(b.state.values).toEqual(['banana']);
});

test('multiple: value selects only this option, values wins, without multiple only the first one stays', () => {
  const b = create();
  b.configure({ multiple: true, values: ['mango', 'x', 'banana', 'mango'] });
  expect(b.state).toMatchObject({ values: ['banana', 'mango', 'x'], value: 'banana' });
  b.configure({ value: 'blueberry' });
  expect(b.state.values).toEqual(['blueberry']);
  b.configure({ values: ['mango', 'banana'] });
  b.configure({ multiple: false });
  expect(b.state).toMatchObject({ values: ['banana'], value: 'banana' });
  b.configure({ values: [] });
  expect(b.state).toMatchObject({ values: [], value: '' });
});

test('multiple: required needs one value, reset takes a list', () => {
  const b = create();
  b.configure({ multiple: true, required: true });
  b.commit();
  expect(b.state.error).toEqual({ code: 'required' });
  b.open(); b.select(1);
  expect(b.state.error).toBeNull();
  b.reset(['mango', 'blueberry']);
  expect(b.state).toMatchObject({ values: ['blueberry', 'mango'], touched: false, open: false });
});
