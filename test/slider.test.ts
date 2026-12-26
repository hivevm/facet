import { expect, mock, test } from 'bun:test';
import { SliderBehavior } from '../components/controls/slider/behavior';

function create() {
  const react = mock(), b = new SliderBehavior(react);
  return { b, events: () => react.mock.calls.flat().filter(Boolean) };
}

test('values keep to limits and steps, steps count from the minimum', () => {
  const { b } = create();
  b.configure({ min: 1, max: 10, step: 4, value: 6 });
  expect(b.state.value).toBe(5);
  b.input(99); expect(b.state.value).toBe(9);
  b.input(-3); expect(b.state.value).toBe(1);
  b.input(NaN); expect(b.state.value).toBe(1);
  b.configure({ min: 0, max: 1, step: 0.1 });
  b.input(0.31); expect(b.state.value).toBe(0.3);
  b.configure({ step: 0 }); b.input(0.123); expect(b.state.value).toBe(0.123);
});

test('input while moving, change once on release', () => {
  const { b, events } = create();
  b.input(5); b.input(5); b.input(6); b.commit(); b.commit();
  expect(events()).toEqual(['input', 'input', 'change']);
  b.input(7); b.input(6); b.commit();
  expect(events()).toEqual(['input', 'input', 'change', 'input', 'input']);
});

test('fraction, also without a range', () => {
  const { b } = create();
  b.configure({ min: 50, max: 150, value: 75 });
  expect(b.fraction).toBe(0.25);
  b.configure({ max: 50 });
  expect([b.fraction, b.state.value]).toEqual([0, 50]);
});

test('disabled does not react', () => {
  const { b, events } = create();
  b.configure({ disabled: true }); b.input(5); b.commit();
  expect([b.state.value, events()]).toEqual([0, []]);
});
