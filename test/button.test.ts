import { expect, mock, test } from 'bun:test';
import { ButtonBehavior } from '../components/controls/button/behavior';

test('disabled: no reaction', () => {
  const react = mock(), b = new ButtonBehavior(react);
  b.configure({ disabled: true, type: 'submit' });
  expect(b.activate()).toBe(false);
  expect(react).not.toHaveBeenCalled();
});

test('submit and reset are reported', () => {
  const react = mock(), b = new ButtonBehavior(react);
  b.configure({ type: 'submit' }); b.activate();
  b.configure({ type: 'reset' }); b.activate();
  expect(react.mock.calls).toEqual([['submit'], ['reset']]);
});
