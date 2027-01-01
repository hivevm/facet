import { afterEach, beforeEach, expect, jest, test } from 'bun:test';
import { HIDE_DELAY, SHOW_DELAY, TooltipBehavior } from '../components/widgets/tooltip/behavior';

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });
function create(text = 'Save') {
  const b = new TooltipBehavior();
  b.configure({ text });
  return b;
}

test('a resting pointer shows it, a passing one does not', () => {
  const b = create();
  b.enter(); jest.advanceTimersByTime(SHOW_DELAY - 1);
  expect(b.state.open).toBe(false);
  b.leave(); jest.advanceTimersByTime(SHOW_DELAY);
  expect(b.state.open).toBe(false);
  b.enter(); jest.advanceTimersByTime(SHOW_DELAY);
  expect(b.state.open).toBe(true);
});

test('it stays when the pointer comes back in time', () => {
  const b = create();
  b.enter(); jest.advanceTimersByTime(SHOW_DELAY);
  b.leave(); jest.advanceTimersByTime(HIDE_DELAY - 1); b.enter(); jest.advanceTimersByTime(HIDE_DELAY);
  expect(b.state.open).toBe(true);
  b.leave(); jest.advanceTimersByTime(HIDE_DELAY);
  expect(b.state.open).toBe(false);
});

// Verifies: ARCH-views-render-into-host
test('focus shows it at once, the pointer does not close it then', () => {
  const b = create();
  b.focus(); expect(b.state.open).toBe(true);
  b.enter(); b.leave(); jest.advanceTimersByTime(HIDE_DELAY);
  expect(b.state.open).toBe(true);
  b.blur(); expect(b.state.open).toBe(false);
});

test('dismiss also stops a waiting one; without a text there is none', () => {
  const b = create();
  b.enter(); b.dismiss(); jest.advanceTimersByTime(SHOW_DELAY);
  expect(b.state.open).toBe(false);
  b.focus(); b.configure({ text: '' });
  expect(b.state.open).toBe(false);
  b.focus(); expect(b.state.open).toBe(false);
});

test('only one at a time', () => {
  const a = create(), b = create();
  a.focus(); b.focus();
  expect([a.state.open, b.state.open]).toEqual([false, true]);
  b.dismiss();
});
