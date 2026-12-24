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
