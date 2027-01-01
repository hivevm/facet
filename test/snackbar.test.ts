import { expect, jest, mock, test, beforeEach, afterEach } from 'bun:test';
import { SnackbarBehavior } from '../components/widgets/snackbar/behavior';

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

function create() {
  const react = mock(), b = new SnackbarBehavior(react);
  return { b, events: () => react.mock.calls.flat() };
}

test('closes after its duration and reports it once', () => {
  const { b, events } = create();
  b.show();
  jest.advanceTimersByTime(3999);
  expect(b.state.open).toBe(true);
  jest.advanceTimersByTime(1);
  b.close();
  expect(b.state.open).toBe(false);
  expect(events()).toEqual(['closed']);
});

test('a new message starts the time again', () => {
  const { b } = create();
  b.show(); jest.advanceTimersByTime(3000);
  b.show(); jest.advanceTimersByTime(3000);
  expect(b.state.open).toBe(true);
  jest.advanceTimersByTime(1000);
  expect(b.state.open).toBe(false);
});

test('stays open while held', () => {
  const { b } = create();
  b.show(); b.hold(true); jest.advanceTimersByTime(60000);
  expect(b.state.open).toBe(true);
  b.hold(false); jest.advanceTimersByTime(4000);
  expect(b.state.open).toBe(false);
});

test('with an action: stays, reports action before closed', () => {
  const { b, events } = create();
  b.configure({ action: 'Undo' }); b.show(); jest.advanceTimersByTime(60000);
  expect(b.state.open).toBe(true);
  b.activate(); b.activate();
  expect(events()).toEqual(['action', 'closed']);
});
