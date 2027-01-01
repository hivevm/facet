import { expect, mock, test } from 'bun:test';
import { ChipBehavior } from '../components/controls/chip/behavior';

test('press: toggles a selectable chip, otherwise only passes the click on', () => {
  const react = mock(), b = new ChipBehavior(react);
  expect([b.press(), b.state.checked]).toEqual([true, false]);
  b.configure({ selectable: true });
  expect([b.press(), b.state.checked]).toEqual([true, true]);
  b.configure({ disabled: true });
  expect([b.press(), b.state.checked]).toEqual([false, true]);
  expect(react.mock.calls.flat()).toEqual(['input', 'change']);
});

test('remove: only asks, and only when it is removable', () => {
  const react = mock(), b = new ChipBehavior(react);
  b.remove();
  b.configure({ removable: true }); b.remove();
  b.configure({ disabled: true }); b.remove();
  expect(react.mock.calls.flat()).toEqual(['remove']);
});

test('a chip that can only be removed is not a button itself', () => {
  const b = new ChipBehavior();
  expect(b.pressable).toBe(true);
  b.configure({ removable: true }); expect(b.pressable).toBe(false);
  b.configure({ selectable: true }); expect(b.pressable).toBe(true);
});
