import { expect, mock, test } from 'bun:test';
import { FieldNumberBehavior, NumberFormat, type FieldNumberConfig } from '../components/controls/field-number/behavior';
import { describe, en } from '../components/shared/messages';

function create(config: Partial<FieldNumberConfig> = {}) {
  const react = mock(), b = new FieldNumberBehavior(react);
  b.configure({ locale: 'en-US', ...config });
  return { b, events: () => react.mock.calls.flat().filter(Boolean) };
}

test('reads numbers in the format of the locale, group separators only between groups of three', () => {
  const en = new NumberFormat('en-US'), de = new NumberFormat('de'), ch = new NumberFormat('de-CH'), fr = new NumberFormat('fr');
  expect([en.parse('1,234.5'), en.parse('1234.5'), en.parse('-.5'), en.parse(' 12 '), en.parse('+3')]).toEqual([1234.5, 1234.5, -0.5, 12, 3]);
  expect([de.parse('1.234,5'), de.parse('1234,5'), de.parse('1.5'), de.parse('1,2,3')]).toEqual([1234.5, 1234.5, undefined, undefined]);
  expect([ch.parse("1'234.5"), ch.parse('1’234.5'), fr.parse('1 234,5'), fr.parse('1\u202f234,5')]).toEqual([1234.5, 1234.5, 1234.5, 1234.5]);
  expect([en.parse(''), en.parse('abc'), en.parse('1e3'), en.parse('12,34'), en.parse('\u22122')]).toEqual([undefined, undefined, undefined, undefined, -2]);
});

test('the value is written as in JavaScript, the text in the format of the locale', () => {
  const { b } = create({ locale: 'de', value: '1234.5' });
  expect(b.state.text).toBe('1.234,5');
  b.configure({ locale: 'en-US' });
  expect(b.state.text).toBe('1,234.5');
  b.configure({ value: 'abc' });
  expect(b.state).toMatchObject({ value: '', text: '' });
});

test('typing reports input when the number changes, commit writes it and reports change', () => {
  const { b, events } = create();
  b.input('12'); b.input('12.'); b.input('1234.50');
  expect(b.state.value).toBe('1234.5');
  b.commit();
  expect(b.state.text).toBe('1,234.5');
  b.commit();
  expect(events()).toEqual(['input', 'input', 'change']);
});

test('a text that is not a number is an error with an example, after commit', () => {
  const { b } = create();
  b.input('12a');
  expect([b.state.value, b.state.error]).toEqual(['', null]);
  b.commit();
  expect(b.state.error).toEqual({ code: 'format' });
  expect(describe(b.state.error, en, b.hint)).toBe('Format: 1,234');
  b.configure({ step: 0.01 });
  expect(b.hint).toBe('1,234.50');
});

test('limits and steps, counted from the minimum', () => {
  const { b } = create({ min: '2', max: '20', step: 3 });
  b.input('1'); b.commit();
  expect(b.state.error).toEqual({ code: 'tooSmall', limit: '2' });
  b.input('1000'); b.commit();
  expect(b.state.error).toEqual({ code: 'tooLarge', limit: '20' });
  b.input('6'); b.commit();
  expect(b.state.error).toEqual({ code: 'step', step: '3' });
  b.input('5'); b.commit();
  expect(b.state.error).toBeNull();
  expect(describe({ code: 'step', step: '3' }, en)).toBe('In steps of 3');
});

test('limits are numbers or their texts; empty and missing ones are none', () => {
  expect(create({ min: 1, max: 8 }).b.limits).toEqual({ min: 1, max: 8 });
  expect(create({ min: '1', max: ' 8 ' }).b.limits).toEqual({ min: 1, max: 8 });
  expect(create({ min: 0, max: '' }).b.limits).toEqual({ min: 0, max: undefined });
  expect(create({ min: { toString: 1 } as never, max: [] as never }).b.limits).toEqual({ min: undefined, max: undefined });
  expect(create({ min: null as never, max: 'x' }).b.limits).toEqual({ min: undefined, max: undefined });
});

test('arrow keys go to the next allowed number and stay within the limits', () => {
  const { b, events } = create({ min: '0', max: '1', step: 0.1 });
  b.stepBy(1);
  expect(b.state.value).toBe('0');
  b.stepBy(1); b.stepBy(1); b.stepBy(1);
  expect([b.state.value, b.state.text]).toEqual(['0.3', '0.3']);
  b.input('0.25');
  b.stepBy(1);
  expect(b.state.value).toBe('0.3');
  b.input('0.25');
  b.stepBy(-1);
  expect(b.state.value).toBe('0.2');
  b.stepBy(100);
  expect(b.state.value).toBe('1');
  b.stepBy(-Infinity);
  expect(b.state.value).toBe('0');
  expect(events().filter((e) => e === 'change').length).toBeGreaterThan(0);
});

test('without a step every number is allowed, the arrow keys move by 1', () => {
  const { b } = create({ step: 0 });
  b.input('2.75'); b.commit();
  expect(b.state.error).toBeNull();
  b.stepBy(1);
  expect(b.state.value).toBe('3.75');
  // Home and End need a limit.
  b.stepBy(Infinity);
  expect(b.state.value).toBe('3.75');
});

test('required only after commit, own error first, reset clears', () => {
  const { b } = create({ required: true });
  expect([b.problem, b.state.error]).toEqual([{ code: 'required' }, null]);
  b.commit();
  expect(b.state.error).toEqual({ code: 'required' });
  b.configure({ customError: 'Too expensive' });
  expect(b.state.error).toEqual({ code: 'custom', message: 'Too expensive' });
  b.configure({ customError: '' });
  b.reset('5');
  expect(b.state).toMatchObject({ value: '5', text: '5', error: null, touched: false });
});

test('a disabled field does not accept input', () => {
  const { b } = create({ disabled: true });
  b.input('3'); b.stepBy(1);
  expect(b.state.value).toBe('');
});

// Verifies: CMP-fields-on-one-base
test('the clear button empties the number, completed with commit (CMP-fields-on-one-base)', () => {
  const { b, events } = create({ value: '12' });
  expect(b.canClear).toBe(true);
  b.clear();
  expect(b.state).toMatchObject({ value: '', text: '' });
  expect(events()).toEqual(['input']);
  b.commit();
  expect(events()).toEqual(['input', 'change']);
  expect(b.canClear).toBe(false);
});

// Verifies: CMP-read-only-and-hints
test('a read-only field keeps its number: no typing, no steps (CMP-read-only-and-hints)', () => {
  const { b } = create({ value: '7', readOnly: true });
  b.input('3'); b.stepBy(1); b.stepBy(Infinity);
  expect(b.state.value).toBe('7');
  expect(b.canClear).toBe(false);
});
