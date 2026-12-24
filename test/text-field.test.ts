import { expect, mock, test } from 'bun:test';
import { TextFieldBehavior } from '../components/text-field/behavior';

test('error only after commit', () => {
  const b = new TextFieldBehavior();
  b.configure({ required: true });
  expect(b.state.error).toBe('');
  b.commit();
  expect(b.state.error).toBe('Required field');
  b.input('Anna');
  expect(b.state.error).toBe('');
});

test('change only when the value changed, reset clears', () => {
  const react = mock(), b = new TextFieldBehavior(react);
  b.input('A'); b.commit(); b.commit();
  expect(react.mock.calls.filter(([r]) => r === 'change').length).toBe(1);
  b.reset();
  expect(b.state.value).toBe('');
});

test('maxLength and disabled', () => {
  const b = new TextFieldBehavior();
  b.configure({ maxLength: 2 }); b.input('abc'); b.commit();
  expect(b.state.error).toBe('At most 2 characters');
  b.configure({ disabled: true }); b.input('x');
  expect(b.state.value).toBe('abc');
});

test('own error: shown immediately, before built-in errors, not when disabled', () => {
  const b = new TextFieldBehavior();
  b.configure({ required: true, customError: 'Taken' });
  expect(b.state.error).toBe('Taken');
  b.commit();
  expect(b.state.error).toBe('Taken');
  b.configure({ disabled: true });
  expect(b.state.error).toBe('');
  b.configure({ disabled: false, customError: '' });
  expect(b.state.error).toBe('Required field');
});

test('own error: stays on input and reset until it is cleared', () => {
  const b = new TextFieldBehavior();
  b.configure({ customError: 'Taken' });
  b.input('x'); b.reset();
  expect(b.problem).toBe('Taken');
  b.configure({ customError: '' });
  expect(b.state.error).toBe('');
});

test('clear: empties the field, change only on commit', () => {
  const react = mock(), b = new TextFieldBehavior(react);
  expect(b.canClear).toBe(false);
  b.configure({ value: 'Anna', required: true });
  expect(b.canClear).toBe(true);
  b.clear();
  expect(b.state.value).toBe('');
  expect(b.state.error).toBe('');
  expect(react.mock.calls.flat().filter(Boolean)).toEqual(['input']);
  b.commit();
  expect(react.mock.calls.flat().filter(Boolean)).toEqual(['input', 'change']);
  b.configure({ value: 'Anna', disabled: true });
  b.clear();
  expect(b.state.value).toBe('Anna');
});

test('counter: only with a maximum length, also beyond it', () => {
  const b = new TextFieldBehavior();
  expect(b.counter).toBe('');
  b.configure({ maxLength: 3 });
  expect(b.counter).toBe('0/3');
  b.input('Anna');
  expect(b.counter).toBe('4/3');
});
