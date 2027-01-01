import { expect, mock, test } from 'bun:test';
import { FieldDateRangeBehavior } from '../components/controls/field-date-range/behavior';

const now = () => new Date(2025, 4, 14, 12);
function create(locale = 'en-US') {
  const react = mock(), b = new FieldDateRangeBehavior(react, now);
  b.configure({ locale });
  return { b, events: () => react.mock.calls.flat().filter(Boolean) };
}

test('typing in both inputs, short forms on completion, one change for both', () => {
  const { b, events } = create('de');
  b.input('start', '3.6.');
  expect(b.state.start).toBe('');
  b.complete('start');
  b.input('end', '10.6.2025');
  expect(b.state).toMatchObject({ start: '2025-06-03', startText: '03.06.2025', end: '2025-06-10', error: null });
  expect(events()).toEqual(['input', 'input']);
  b.commit(); b.commit();
  expect(events()).toEqual(['input', 'input', 'change']);
});

test('a range from the calendar closes it and is completed at once', () => {
  const { b, events } = create();
  b.pick('2025-05-18', '2025-05-22');
  expect(b.state.start).toBe('');
  b.open(); b.pick('2025-05-18', '2025-05-22');
  expect(b.state).toMatchObject({ open: false, start: '2025-05-18', end: '2025-05-22', startText: '05/18/2025', touched: true });
  expect(events()).toEqual(['input', 'change']);
});

test('limits: days beyond cannot be chosen, typed ones are errors', () => {
  const { b } = create();
  b.configure({ min: '2025-05-10', max: '2025-05-31' });
  b.open(); b.pick('2025-05-05', '2025-05-12');
  expect(b.state).toMatchObject({ open: true, start: '' });
  b.input('end', '06/02/2025'); b.commit();
  expect(b.state.error).toEqual({ code: 'after', limit: '05/31/2025' });
});

test('errors: order, format, required for both, own error first, shown after leaving, reset clears', () => {
  const { b } = create();
  b.configure({ required: true });
  b.input('start', '05/20/2025');
  expect([b.problem, b.state.error]).toEqual([{ code: 'required' }, null]);
  b.input('end', '05/10/2025'); b.commit();
  expect(b.state.error).toEqual({ code: 'order' });
  b.input('end', '05/45'); b.commit();
  expect(b.state.error).toEqual({ code: 'format' });
  b.configure({ customError: 'Fully booked' });
  expect(b.state.error).toEqual({ code: 'custom', message: 'Fully booked' });
  b.configure({ customError: '' });
  b.reset('2025-05-01', '2025-05-02');
  expect(b.state).toMatchObject({ start: '2025-05-01', end: '2025-05-02', error: null, touched: false });
});

test('disabled: does not open and does not react', () => {
  const { b, events } = create();
  b.configure({ disabled: true });
  b.open(); b.input('start', '05/20/2025'); b.commit();
  expect(b.state).toMatchObject({ open: false, start: '' });
  expect(events()).toEqual([]);
});

// Verifies: CMP-fields-share-anatomy
test('the clear button empties both inputs, completed with commit (CMP-fields-share-anatomy)', () => {
  const { b, events } = create();
  b.configure({ start: '2025-05-01', end: '2025-05-03' });
  expect(b.canClear).toBe(true);
  b.clear();
  expect(b.state).toMatchObject({ start: '', end: '', startText: '', endText: '' });
  expect(events()).toEqual(['input']);
  b.commit();
  expect(events()).toEqual(['input', 'change']);
  expect(b.canClear).toBe(false);
});

// Verifies: CMP-read-only-and-hints
test('read-only: keeps both dates, does not open, nothing to clear, no problem shown (CMP-read-only-and-hints)', () => {
  const { b, events } = create();
  b.configure({ start: '2025-05-03', end: '2025-05-01', readOnly: true });
  b.open(); b.input('start', '05/20/2025'); b.clear(); b.commit();
  expect(b.state).toMatchObject({ open: false, start: '2025-05-03', end: '2025-05-01', readOnly: true, error: null });
  expect(b.canClear).toBe(false);
  expect(events()).toEqual([]);
});
