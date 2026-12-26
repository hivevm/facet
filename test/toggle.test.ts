import { expect, mock, test } from 'bun:test';
import { CheckboxBehavior } from '../components/controls/checkbox/behavior';
import { SwitchBehavior } from '../components/controls/switch/behavior';

for (const Behavior of [CheckboxBehavior, SwitchBehavior]) {
  test(`${Behavior.name}: toggle reports input and change`, () => {
    const react = mock(), b = new Behavior(react);
    expect(b.toggle()).toBe(true);
    expect(b.state.checked).toBe(true);
    expect(react.mock.calls).toEqual([['input'], ['change']]);
    b.reset(false);
    expect(b.state.checked).toBe(false);
  });

  test(`${Behavior.name}: disabled does not react`, () => {
    const react = mock(), b = new Behavior(react);
    b.configure({ disabled: true });
    expect(b.toggle()).toBe(false);
    expect(b.state.checked).toBe(false);
    expect(react).not.toHaveBeenCalled();
  });
}

test('checkbox: toggle ends indeterminate', () => {
  const b = new CheckboxBehavior();
  b.configure({ indeterminate: true });
  b.toggle();
  expect(b.state).toMatchObject({ checked: true, indeterminate: false });
});

test('checkbox: required error only after commit, reset clears it', () => {
  const b = new CheckboxBehavior();
  b.configure({ required: true });
  expect([b.problem, b.state.error]).toEqual([{ code: 'required' }, null]);
  b.commit();
  expect(b.state.error).toEqual({ code: 'required' });
  b.toggle();
  expect(b.state.error).toBeNull();
  b.reset(false);
  expect([b.problem, b.state.error]).toEqual([{ code: 'required' }, null]);
});
