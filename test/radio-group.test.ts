import { expect, mock, test } from 'bun:test';
import { RadioGroupBehavior } from '../components/controls/radio-group/behavior';

// Selecting and moving are shared with the segmented button, see segmented-button.test.ts.
function create() {
  const react = mock(), b = new RadioGroupBehavior(react);
  b.configure({ options: ['a', 'b'].map((v) => ({ value: v, label: v, group: '', disabled: false })) });
  return { b, events: () => react.mock.calls.flat() };
}

test('select reports input and change, only when the value changed', () => {
  const { b, events } = create();
  b.select(1); b.select(1);
  expect(events()).toEqual(['input', 'change']);
});

test('required error only after leaving, a selection or reset clears it', () => {
  const { b } = create();
  b.configure({ required: true });
  expect([b.problem, b.state.error]).toEqual([{ code: 'required' }, null]);
  b.commit();
  expect(b.state.error).toEqual({ code: 'required' });
  b.select(0);
  expect([b.problem, b.state.error]).toEqual([null, null]);
  b.reset('');
  expect([b.problem, b.state.error]).toEqual([{ code: 'required' }, null]);
});

test('a value without an option counts as no selection', () => {
  const { b } = create();
  b.configure({ required: true, value: 'x' });
  expect(b.problem).toEqual({ code: 'required' });
});

test('own error first and at once, not while disabled', () => {
  const { b } = create();
  b.configure({ required: true, customError: 'Sold out' });
  expect(b.state.error).toEqual({ code: 'custom', message: 'Sold out' });
  b.configure({ disabled: true });
  expect(b.state.error).toBeNull();
});
