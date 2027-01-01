import { expect, mock, test } from 'bun:test';
import { FieldTextBehavior } from '../components/controls/field-text/behavior';

test('error only after commit', () => {
  const b = new FieldTextBehavior();
  b.configure({ required: true });
  expect(b.state.error).toBeNull();
  b.commit();
  expect(b.state.error).toEqual({ code: 'required' });
  b.input('Anna');
  expect(b.state.error).toBeNull();
});

test('change only when the value changed, reset clears', () => {
  const react = mock(), b = new FieldTextBehavior(react);
  b.input('A'); b.commit(); b.commit();
  expect(react.mock.calls.filter(([r]) => r === 'change').length).toBe(1);
  b.reset();
  expect(b.state.value).toBe('');
});

test('maxLength and disabled', () => {
  const b = new FieldTextBehavior();
  b.configure({ maxLength: 2 }); b.input('abc'); b.commit();
  expect(b.state.error).toEqual({ code: 'tooLong', max: 2 });
  b.configure({ disabled: true }); b.input('x');
  expect(b.state.value).toBe('abc');
});

test('own error: shown immediately, before built-in errors, not when disabled', () => {
  const b = new FieldTextBehavior();
  b.configure({ required: true, customError: 'Taken' });
  expect(b.state.error).toEqual({ code: 'custom', message: 'Taken' });
  b.commit();
  expect(b.state.error).toEqual({ code: 'custom', message: 'Taken' });
  b.configure({ disabled: true });
  expect(b.state.error).toBeNull();
  b.configure({ disabled: false, customError: '' });
  expect(b.state.error).toEqual({ code: 'required' });
});

test('own error: stays on input and reset until it is cleared', () => {
  const b = new FieldTextBehavior();
  b.configure({ customError: 'Taken' });
  b.input('x'); b.reset();
  expect(b.problem).toEqual({ code: 'custom', message: 'Taken' });
  b.configure({ customError: '' });
  expect(b.state.error).toBeNull();
});

test('clear: empties the field, change only on commit', () => {
  const react = mock(), b = new FieldTextBehavior(react);
  expect(b.canClear).toBe(false);
  b.configure({ value: 'Anna', required: true });
  expect(b.canClear).toBe(true);
  b.clear();
  expect(b.state.value).toBe('');
  expect(b.state.error).toBeNull();
  expect(react.mock.calls.flat().filter(Boolean)).toEqual(['input']);
  b.commit();
  expect(react.mock.calls.flat().filter(Boolean)).toEqual(['input', 'change']);
  b.configure({ value: 'Anna', disabled: true });
  b.clear();
  expect(b.state.value).toBe('Anna');
});

test('counter: only with a maximum length, also beyond it', () => {
  const b = new FieldTextBehavior();
  expect(b.counter).toBe('');
  b.configure({ maxLength: 3 });
  expect(b.counter).toBe('0/3');
  b.input('Anna');
  expect(b.counter).toBe('4/3');
});

// Verifies: CMP-fields-share-anatomy
test('reset returns to the given value, as to the attribute value of a form, and the field is untouched again', () => {
  const b = new FieldTextBehavior();
  b.configure({ value: 'Initial', required: true });
  b.input(''); b.commit();
  expect(b.state.error).toEqual({ code: 'required' });
  b.reset('Initial');
  expect(b.state).toMatchObject({ value: 'Initial', text: 'Initial', touched: false, error: null });
});

// Verifies: CMP-read-only-and-hints
test('read-only: no typing, no clearing, no problem shown, but the value stays (CMP-read-only-and-hints)', () => {
  const b = new FieldTextBehavior();
  b.configure({ value: 'key-1', readOnly: true, required: true, maxLength: 2 });
  b.input('x');
  expect(b.state.value).toBe('key-1');
  expect(b.canClear).toBe(false);
  b.commit();
  expect(b.state.error).toBeNull();
  b.configure({ readOnly: false });
  expect(b.state.error).toEqual({ code: 'tooLong', max: 2 });
});

// Verifies: CMP-read-only-and-hints
test('pattern: the whole text matches, as the native attribute; empty or not valid is none', () => {
  const b = new FieldTextBehavior();
  b.configure({ pattern: '[a-z0-9]+' });
  b.input('abc1'); b.commit();
  expect(b.state.error).toBeNull();
  b.input('abc 1'); b.commit();
  expect(b.state.error).toEqual({ code: 'pattern' });
  b.input('Abc');
  expect(b.problem).toEqual({ code: 'pattern' });
  b.input('');
  expect(b.problem).toBeNull();
  b.configure({ pattern: '[a-z' }); b.input('?');
  expect(b.problem).toBeNull();
});
