import { expect, mock, test } from 'bun:test';
import { OptionListBehavior } from '../components/pickers/option-list/behavior';

const option = (label: string, disabled = false, group = '') => ({ value: label.toLowerCase(), label, group, disabled });
const OPTIONS = [option('Apple', false, 'Sweet'), option('Banana', true, 'Sweet'), option('Cherry', false, 'Sweet'), option('Date'), option('Éclair')];
function create(react: (reaction?: string) => void = () => {}) {
  const b = new OptionListBehavior(react);
  b.configure({ options: OPTIONS });
  return b;
}
const active = (b: OptionListBehavior) => b.state.options[b.state.active]?.label;
const events = (react: ReturnType<typeof mock>) => react.mock.calls.flat().filter(Boolean);

test('on its own always open, active at the chosen option, otherwise the first one', () => {
  const b = create();
  expect([b.state.open, active(b)]).toEqual([true, 'Apple']);
  b.configure({ value: 'date' });
  expect(active(b)).toBe('Date');
  b.move(-1);
  expect(active(b)).toBe('Cherry');
  b.close();
  expect(b.state.open).toBe(true);
});

test('moving skips options that cannot be chosen, and stops at both ends', () => {
  const b = create();
  b.move(1); expect(active(b)).toBe('Cherry');
  b.move(-10); expect(active(b)).toBe('Apple');
  b.move(Infinity); expect(active(b)).toBe('Éclair');
});

test('choosing reports input and change, only when something changed', () => {
  const react = mock(), b = create(react);
  b.select(2);
  b.select(2);
  b.select(1);
  expect([b.state.value, events(react)]).toEqual(['cherry', ['input', 'change']]);
});

test('multiple: an option is chosen or removed again, values in the order of the options', () => {
  const b = create();
  b.configure({ multiple: true });
  b.select(3); b.select(0); b.select(4); b.select(3);
  expect(b.state).toMatchObject({ value: 'apple', values: ['apple', 'éclair'] });
  b.configure({ multiple: false });
  expect(b.state.values).toEqual(['apple']);
});

test('the query shows only matching options, without case and accents', () => {
  const b = create();
  b.configure({ query: 'e' });
  expect(b.visible.map((i) => OPTIONS[i]!.label)).toEqual(['Apple', 'Cherry', 'Date', 'Éclair']);
  b.configure({ query: 'ecl' });
  expect([b.visible, active(b)]).toEqual([[4], 'Éclair']);
  b.select(0);
  expect(b.state.value).toBe('');
});

test('controlled: the field sets the active option, the list does not move it', () => {
  const b = new OptionListBehavior();
  b.configure({ options: OPTIONS, controlled: true, active: -1 });
  expect(b.state.active).toBe(-1);
  b.configure({ active: 1, values: ['date'] });
  expect([b.state.active, b.isSelected(3)]).toEqual([1, true]);
});

test('disabled: nothing active, nothing can be chosen', () => {
  const react = mock(), b = create(react);
  b.configure({ disabled: true });
  b.select(0); b.move(1); b.search('d');
  expect([b.state.active, b.state.value, events(react)]).toEqual([-1, '', []]);
});

test('typing goes to the next option that starts with it', () => {
  const b = create();
  b.search('d', 0);
  expect(active(b)).toBe('Date');
  b.search('c', 1000);
  expect(active(b)).toBe('Cherry');
});
