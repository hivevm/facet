import { expect, mock, test } from 'bun:test';
import { IconButtonBehavior } from '../components/controls/icon-button/behavior';

test('without toggle: pressed does not change and there is no change', () => {
  const react = mock(), b = new IconButtonBehavior(react);
  expect(b.activate()).toBe(true);
  expect(b.state.pressed).toBe(false);
  expect(react).not.toHaveBeenCalled();
});

// Verifies: CMP-toggles-and-filled-icon-buttons
test('a toggle flips pressed and reports change, every time', () => {
  const react = mock(), b = new IconButtonBehavior(react);
  b.configure({ toggle: true });
  b.activate();
  expect(b.state.pressed).toBe(true);
  b.activate();
  expect(b.state.pressed).toBe(false);
  expect(react.mock.calls).toEqual([['change'], ['change']]);
});

test('revert takes the flip back, and does nothing without toggle', () => {
  const b = new IconButtonBehavior();
  b.configure({ toggle: true, pressed: true });
  b.activate();
  b.revert();
  expect(b.state.pressed).toBe(true);
  b.configure({ toggle: false });
  b.revert();
  expect(b.state.pressed).toBe(true);
});

test('a disabled toggle does not flip', () => {
  const react = mock(), b = new IconButtonBehavior(react);
  b.configure({ toggle: true, disabled: true });
  expect(b.activate()).toBe(false);
  expect(b.state.pressed).toBe(false);
  expect(react).not.toHaveBeenCalled();
});

test('a toggle reports change before the form reacts', () => {
  const react = mock(), b = new IconButtonBehavior(react);
  b.configure({ toggle: true, type: 'submit' });
  b.activate();
  expect(react.mock.calls).toEqual([['change'], ['submit']]);
});
