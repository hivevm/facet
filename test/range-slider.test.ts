import { expect, mock, test } from 'bun:test';
import { RangeSliderBehavior } from '../components/controls/range-slider/behavior';

function create() {
  const react = mock(), b = new RangeSliderBehavior(react);
  return { b, events: () => react.mock.calls.flat().filter(Boolean) };
}

test('values keep to limits and steps, and are swapped if start lies after end', () => {
  const { b } = create();
  b.configure({ min: 0, max: 50, step: 5, start: 12, end: 99 });
  expect([b.state.start, b.state.end]).toEqual([10, 50]);
  b.configure({ start: 40, end: 20 });
  expect([b.state.start, b.state.end]).toEqual([20, 40]);
});

test('a handle stops at the other one', () => {
  const { b } = create();
  b.configure({ start: 20, end: 60 });
  b.input('start', 80);
  expect(b.state.start).toBe(60);
  b.input('end', 10);
  expect(b.state.end).toBe(60);
  b.input('end', 70);
  expect([b.state.start, b.state.end]).toEqual([60, 70]);
});

test('input while moving, change once on release', () => {
  const { b, events } = create();
  b.configure({ start: 20, end: 60 });
  b.input('start', 25); b.input('start', 25); b.input('end', 50); b.commit(); b.commit();
  expect(events()).toEqual(['input', 'input', 'change']);
  b.input('start', 30); b.input('start', 25); b.commit();
  expect(events()).toEqual(['input', 'input', 'change', 'input', 'input']);
});

test('a press on the track moves the nearest handle and commits', () => {
  const { b, events } = create();
  b.configure({ start: 20, end: 60 });
  expect(b.press(30)).toBe('start');
  expect(b.press(55)).toBe('end');
  expect(b.press(90)).toBe('end');
  expect(b.press(5)).toBe('start');
  expect([b.state.start, b.state.end]).toEqual([5, 90]);
  expect(events().filter((e) => e === 'change')).toHaveLength(4);
  b.configure({ start: 50, end: 50 });
  expect(b.press(40)).toBe('start');
  b.configure({ start: 50, end: 50 });
  expect(b.press(60)).toBe('end');
});

test('fractions, also without a range', () => {
  const { b } = create();
  b.configure({ min: 50, max: 150, start: 75, end: 125 });
  expect([b.fraction('start'), b.fraction('end')]).toEqual([0.25, 0.75]);
  b.configure({ max: 50 });
  expect([b.fraction('start'), b.state.start, b.state.end]).toEqual([0, 50, 50]);
});

test('disabled does not react', () => {
  const { b, events } = create();
  b.configure({ disabled: true }); b.input('start', 5); b.press(90); b.commit();
  expect([b.state.start, b.state.end, events()]).toEqual([0, 100, []]);
});
