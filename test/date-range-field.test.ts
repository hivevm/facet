import { expect, mock, test } from 'bun:test';
import { DateRangeFieldBehavior } from '../components/controls/date-range-field/behavior';

const now = () => new Date(2025, 4, 14, 12);
function create(locale = 'en-US') {
  const react = mock(), b = new DateRangeFieldBehavior(react, now);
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

test('the calendar chooses the start, then the end, and closes', () => {
  const { b, events } = create();
  b.open();
  expect(b.state).toMatchObject({ open: true, active: '2025-05-14', anchor: '' });
  b.pick('2025-05-20');
  expect(b.state).toMatchObject({ open: true, anchor: '2025-05-20', start: '' });
  b.pick('2025-05-18');
  expect(b.state).toMatchObject({ anchor: '2025-05-18', active: '2025-05-18' });
  b.pick('2025-05-22');
  expect(b.state).toMatchObject({ open: false, start: '2025-05-18', end: '2025-05-22', startText: '05/18/2025', anchor: '' });
  expect(events()).toEqual(['input', 'change']);
});

test('places of the days, also while the end is chosen', () => {
  const { b } = create();
  b.configure({ start: '2025-05-10', end: '2025-05-12' });
  expect(['2025-05-09', '2025-05-10', '2025-05-11', '2025-05-12'].map((d) => b.place(d))).toEqual(['', 'start', 'between', 'end']);
  b.open(); b.pick('2025-05-20');
  expect(b.place('2025-05-10')).toBe('');
  expect(b.place('2025-05-20')).toBe('single');
  b.hover('2025-05-23');
  expect(['2025-05-20', '2025-05-21', '2025-05-23'].map((d) => b.place(d))).toEqual(['start', 'between', 'end']);
  b.hover(''); b.move(2);
  expect(b.place('2025-05-22')).toBe('end');
});

test('closing before the end keeps the old range', () => {
  const { b, events } = create();
  b.configure({ start: '2025-05-10', end: '2025-05-12' });
  b.open(); b.pick('2025-05-20'); b.close();
  expect(b.state).toMatchObject({ start: '2025-05-10', end: '2025-05-12', anchor: '' });
  expect(events()).toEqual([]);
});

test('limits: days beyond cannot be chosen, typed ones are errors', () => {
  const { b } = create();
  b.configure({ min: '2025-05-10', max: '2025-05-31' });
  b.open(); b.pick('2025-05-05');
  expect(b.state.anchor).toBe('');
  expect(b.weeks.flat().find((d) => d?.date === '2025-05-05')?.disabled).toBe(true);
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
