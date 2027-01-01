import { expect, mock, test } from 'bun:test';
import { FieldOptionBehavior, fold, type Reaction } from '../components/controls/field-option/behavior';

const option = (label: string, disabled = false) => ({ value: fold(label), label, group: '', disabled });
function create(react: (reaction?: Reaction) => void = () => {}) {
  const b = new FieldOptionBehavior(react);
  b.configure({ options: [option('Apple'), option('Apricot'), option('Banana'), option('Crème brûlée', true), option('Mango')] });
  return b;
}
const labels = (b: FieldOptionBehavior) => b.visible.map((i) => b.state.options[i]!.label);
const active = (b: FieldOptionBehavior) => b.state.options[b.state.active]?.label;
const events = (react: ReturnType<typeof mock>) => react.mock.calls.flat().filter(Boolean);

test('typing filters the options by what they contain, without case and accents, and opens the list', () => {
  const b = create();
  b.input('AN');
  expect(b.state.open).toBe(true);
  expect(labels(b)).toEqual(['Banana', 'Mango']);
  expect(active(b)).toBe('Banana');
  b.input('creme');
  expect(labels(b)).toEqual(['Crème brûlée']);
  // Only a disabled option: nothing to choose, the list closes.
  expect(b.state.open).toBe(false);
});

test('opening without typing shows all options, at the chosen one', () => {
  const b = create();
  b.configure({ value: 'mango' });
  expect(b.state.text).toBe('Mango');
  b.open();
  expect([labels(b).length, active(b)]).toEqual([5, 'Mango']);
  b.move(-1);
  expect(active(b)).toBe('Banana');
});

test('select takes over label and value, reports input and change once', () => {
  const react = mock(), b = create(react);
  b.input('apr');
  b.select();
  expect(b.state).toMatchObject({ value: 'apricot', text: 'Apricot', open: false });
  b.open(); b.select(1);
  expect(events(react)).toEqual(['input', 'change']);
});

test('the value does not change while typing, only when leaving', () => {
  const react = mock(), b = create(react);
  b.input('mango');
  expect(b.state.value).toBe('');
  expect(events(react)).toEqual([]);
  b.commit();
  expect(b.state).toMatchObject({ value: 'mango', text: 'Mango', open: false, error: null });
  expect(events(react)).toEqual(['input', 'change']);
});

test('a text that is none of the options is an error, and empties the value', () => {
  const b = create();
  b.configure({ value: 'apple' });
  b.input('Kiwi'); b.commit();
  expect(b.state).toMatchObject({ value: '', text: 'Kiwi', error: { code: 'notInList' } });
  // New options keep the text.
  b.configure({ options: [option('Apple')] });
  expect(b.state.text).toBe('Kiwi');
});

test('free: a text of its own is the value, no option is active while typing', () => {
  const react = mock(), b = create(react);
  b.configure({ free: true });
  b.input('ap');
  expect([b.state.open, b.state.active]).toEqual([true, -1]);
  b.input('Kiwi'); b.commit();
  expect(b.state).toMatchObject({ value: 'Kiwi', text: 'Kiwi', error: null });
  b.input('apple'); b.commit();
  expect(b.state.value).toBe('apple');
  b.configure({ value: 'Pear' });
  expect(b.state.text).toBe('Pear');
  expect(events(react)).toEqual(['input', 'change', 'input', 'change']);
});

test('clear empties the input without opening, the value follows when leaving', () => {
  const b = create();
  b.configure({ value: 'banana' });
  b.clear();
  expect(b.state).toMatchObject({ text: '', value: 'banana', open: false });
  b.commit();
  expect(b.state.value).toBe('');
});

test('a value set before its options shows its label as soon as they are there', () => {
  const b = new FieldOptionBehavior();
  b.configure({ value: 'mango' });
  expect(b.state.text).toBe('');
  b.configure({ options: [option('Mango')] });
  expect(b.state.text).toBe('Mango');
});

test('errors: required only after commit, own error first, reset clears', () => {
  const b = create();
  b.configure({ required: true });
  expect([b.problem, b.state.error]).toEqual([{ code: 'required' }, null]);
  b.commit();
  expect(b.state.error).toEqual({ code: 'required' });
  b.configure({ customError: 'Sold out' });
  expect(b.state.error).toEqual({ code: 'custom', message: 'Sold out' });
  b.configure({ customError: '' });
  b.input('xyz'); b.commit();
  b.reset('apple');
  expect(b.state).toMatchObject({ value: 'apple', text: 'Apple', error: null, touched: false });
});

test('disabled: does not open, ignores typing, closes when it becomes so', () => {
  const b = create();
  b.open(); b.configure({ disabled: true });
  expect(b.state.open).toBe(false);
  b.input('a'); b.open(); b.select(0);
  expect(b.state).toMatchObject({ open: false, text: '', value: '' });
});

test('multiple: an option is added or removed, the input is emptied, the list stays open with all options', () => {
  const react = mock(), b = create(react);
  b.configure({ multiple: true });
  b.input('man');
  b.select();
  expect(b.state).toMatchObject({ values: ['mango'], value: 'mango', text: '', open: true });
  expect(labels(b)).toHaveLength(5);
  b.select(0);
  expect(b.state.values).toEqual(['apple', 'mango']);
  b.select(4);
  expect(b.state.values).toEqual(['apple']);
  expect(events(react)).toEqual(['input', 'change', 'input', 'change', 'input', 'change']);
});

test('multiple: take() adds the option with the typed label, with free also an own text, and empties the input', () => {
  const b = create();
  b.configure({ multiple: true });
  b.input('banana');
  expect([b.take(), b.state.values, b.state.text]).toEqual([true, ['banana'], '']);
  b.input('kiwi');
  expect([b.take(), b.state.values, b.state.text]).toEqual([false, ['banana'], 'kiwi']);
  b.configure({ free: true });
  expect([b.take(), b.state.values, b.state.text]).toEqual([true, ['banana', 'kiwi'], '']);
  expect(b.labels).toEqual(['Banana', 'kiwi']);
});

test('multiple: leaving with a text that is none of the options keeps it as an error, remove takes a value out', () => {
  const react = mock(), b = create(react);
  b.configure({ multiple: true, values: ['mango', 'apple'], required: true });
  expect(b.state).toMatchObject({ values: ['apple', 'mango'], text: '' });
  b.input('kiwi');
  expect(b.problem).toBeNull();
  b.commit();
  expect(b.state).toMatchObject({ values: ['apple', 'mango'], text: 'kiwi', error: { code: 'notInList' } });
  b.clear(); b.commit();
  expect(b.state.error).toBeNull();
  b.remove('apple'); b.remove('mango');
  expect(b.state).toMatchObject({ values: [], value: '', error: { code: 'required' } });
  expect(events(react)).toEqual(['input', 'change', 'input', 'change']);
});

test('multiple: value chooses only this value, turning multiple off keeps the first one, reset takes a list', () => {
  const b = create();
  b.configure({ multiple: true, values: ['mango', 'apple'] });
  b.configure({ value: 'banana' });
  expect(b.state.values).toEqual(['banana']);
  b.configure({ values: ['mango', 'apple'] });
  b.configure({ multiple: false });
  expect(b.state).toMatchObject({ values: ['apple'], value: 'apple', text: 'Apple' });
  b.configure({ multiple: true });
  b.reset(['mango', 'banana']);
  expect(b.state).toMatchObject({ values: ['banana', 'mango'], text: '', touched: false });
});

test('turning multiple on empties the input, the value stays', () => {
  const b = create();
  b.configure({ value: 'mango' });
  b.configure({ multiple: true });
  expect(b.state).toMatchObject({ values: ['mango'], text: '' });
});

// Verifies: CMP-fields-share-anatomy
test('the clear button empties text and values at once, reported as a choice (CMP-fields-share-anatomy)', () => {
  const react = mock(), b = create(react);
  b.configure({ multiple: true, values: ['apple', 'mango'] });
  expect(b.canClear).toBe(true);
  b.empty();
  expect(b.state).toMatchObject({ values: [], value: '', text: '', open: false });
  expect(events(react)).toEqual(['input', 'change']);
  expect(b.canClear).toBe(false);
});
