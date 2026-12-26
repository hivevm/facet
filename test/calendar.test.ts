import { expect, mock, test } from 'bun:test';
import { CalendarBehavior } from '../components/shared/pickers/calendar/behavior';

const now = () => new Date(2025, 4, 14, 12);
function create(locale = 'en-US') {
  const react = mock(), b = new CalendarBehavior(react, now);
  b.configure({ locale });
  return { b, events: () => react.mock.calls.flat().filter(Boolean) };
}

test('shows the month of the value, otherwise today, always within the limits', () => {
  const { b } = create();
  expect(b.state.active).toBe('2025-05-14');
  b.configure({ min: '2025-07-01' });
  expect(b.state.active).toBe('2025-07-01');
  b.configure({ value: '2025-08-05' });
  expect(b.state).toMatchObject({ value: '2025-08-05', active: '2025-08-05', draft: '2025-08-05' });
  b.configure({ value: 'tomorrow' });
  expect(b.state).toMatchObject({ value: '', active: '2025-08-05' });
});

test('weeks: six rows, first day of the week from the locale', () => {
  const { b } = create('de');
  b.configure({ value: '2025-05-14' });
  expect(b.weeks).toHaveLength(6);
  // 2025-05-01 was a Thursday.
  expect(b.weeks[0]!.map((d) => (d && !d.outside ? d.day : 0))).toEqual([0, 0, 0, 1, 2, 3, 4]);
  expect(b.weekdays.map((d) => d.long)[0]).toBe('Montag');
  b.configure({ locale: 'en-US' });
  expect(b.weeks[0]!.map((d) => (d && !d.outside ? d.day : 0))).toEqual([0, 0, 0, 0, 1, 2, 3]);
  expect(b.weekdays.map((d) => d.long)[0]).toBe('Sunday');
  expect(b.weeks.flat().filter((d) => !d!.outside)).toHaveLength(31);
  expect(b.weeks[0]![0]).toEqual({ date: '2025-04-27', day: 27, disabled: false, outside: true });
  b.configure({ value: '0001-01-01' });
  expect(b.weeks[0]!.filter((d) => !d)).toHaveLength(1);
});

test('moving stays within the limits', () => {
  const { b } = create('de');
  b.configure({ value: '2025-05-14', min: '2025-05-05', max: '2025-06-20' });
  b.moveInWeek(1); expect(b.state.active).toBe('2025-05-18');
  b.moveInWeek(-1); expect(b.state.active).toBe('2025-05-12');
  b.move(-7); b.move(-7); expect(b.state.active).toBe('2025-05-05');
  expect([b.canMove(-1), b.canMove(1)]).toEqual([false, true]);
  b.moveMonths(12); expect(b.state.active).toBe('2025-06-20');
  expect(b.canMove(1)).toBe(false);
});

test('a pressed day is the value at once, days beyond the limits cannot be chosen', () => {
  const { b, events } = create();
  b.configure({ max: '2025-05-20' });
  b.press('2025-05-21');
  expect(b.state.value).toBe('');
  b.press('2025-05-20');
  expect(b.state.value).toBe('2025-05-20');
  expect(events()).toEqual(['input', 'change']);
});

test('with confirm, a pressed day is a draft until OK; Cancel reports cancel', () => {
  const { b, events } = create();
  b.configure({ confirm: true });
  expect([b.canConfirm, b.headline]).toEqual([false, '']);
  b.press('2025-06-01');
  expect(b.state).toMatchObject({ value: '', draft: '2025-06-01', active: '2025-06-01' });
  expect(b.headline).toBe('Sun, Jun 1');
  expect(events()).toEqual([]);
  b.accept();
  expect(b.state.value).toBe('2025-06-01');
  b.cancel();
  expect(events()).toEqual(['input', 'change', 'cancel']);
});

test('menus: months and years within the limits, then the days again', () => {
  const { b } = create();
  b.configure({ value: '2025-05-31', min: '2024-03-01', max: '2025-06-20', confirm: true });
  b.show('months');
  expect(b.months.filter((m) => !m.disabled).map((m) => m.label)).toEqual(['January', 'February', 'March', 'April', 'May', 'June']);
  b.jump(b.months[1]!.value);
  expect(b.state).toMatchObject({ view: 'days', active: '2025-02-28' });
  expect(b.years.map((y) => y.label)).toEqual(['2024', '2025']);
  b.jump(b.years[0]!.value);
  expect(b.state.active).toBe('2024-03-01');
  expect([b.canMove(-12), b.canMove(12)]).toEqual([false, true]);
  b.configure({ min: '', max: '' });
  expect([b.years[0]!.label, b.years.at(-1)!.label]).toEqual(['1900', '2100']);
});

test('range: first the start, then the end; a day before the start is the new start', () => {
  const { b, events } = create();
  b.configure({ range: true });
  b.press('2025-05-20');
  expect(b.state).toMatchObject({ anchor: '2025-05-20', start: '' });
  b.press('2025-05-18');
  expect(b.state).toMatchObject({ anchor: '2025-05-18', active: '2025-05-18' });
  expect(events()).toEqual([]);
  b.press('2025-05-22');
  expect(b.state).toMatchObject({ start: '2025-05-18', end: '2025-05-22', anchor: '' });
  expect(events()).toEqual(['input', 'change']);
});

test('range: places of the days, also while the end is chosen', () => {
  const { b } = create();
  b.configure({ range: true, start: '2025-05-10', end: '2025-05-12' });
  expect(['2025-05-09', '2025-05-10', '2025-05-11', '2025-05-12'].map((d) => b.place(d))).toEqual(['', 'start', 'between', 'end']);
  b.press('2025-05-20');
  expect(b.place('2025-05-10')).toBe('');
  expect(b.place('2025-05-20')).toBe('single');
  b.hover('2025-05-23');
  expect(['2025-05-20', '2025-05-21', '2025-05-23'].map((d) => b.place(d))).toEqual(['start', 'between', 'end']);
  b.hover(''); b.move(2);
  expect(b.place('2025-05-22')).toBe('end');
});

test('range: opens at the start, otherwise at the end; days beyond the limits are disabled', () => {
  const { b } = create();
  b.configure({ range: true, end: '2025-07-03', min: '2025-05-10', max: '2025-07-31' });
  expect(b.state.active).toBe('2025-07-03');
  b.configure({ start: '2025-06-01' });
  expect(b.state.active).toBe('2025-06-01');
  b.press('2025-07-31'); b.press('2025-08-01');
  expect(b.state).toMatchObject({ anchor: '2025-07-31', end: '2025-07-03' });
  b.moveMonths(-2);
  expect(b.weeks.flat().find((d) => d?.date === '2025-05-05')?.disabled).toBe(true);
});

test('disabled: nothing can be chosen', () => {
  const { b, events } = create();
  b.configure({ disabled: true });
  b.press('2025-05-20');
  expect(b.state.value).toBe('');
  expect(events()).toEqual([]);
});
