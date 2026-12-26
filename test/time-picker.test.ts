import { expect, mock, test } from 'bun:test';
import { TimePickerBehavior } from '../components/shared/pickers/time-picker/behavior';

const now = () => new Date(2025, 4, 14, 9, 40);
function create(value = '14:30', locale = 'en-US', min = '', max = '') {
  const c = new TimePickerBehavior(undefined, now);
  c.configure({ value, min, max, locale });
  return c;
}
/** Press at the position of an hour of a clock with twelve hours. */
const press = (c: TimePickerBehavior, turn: number, distance = 0.4, exact = false) =>
  c.point(Math.sin(turn * 2 * Math.PI) * distance, -Math.cos(turn * 2 * Math.PI) * distance, exact);

test('twelve or 24 hours from the locale', () => {
  const us = create('00:05'), de = create('00:05', 'de');
  expect([us.twelve, us.state.text, us.periods.map((p) => p.label)]).toEqual([true, { hour: '12', minute: '05' }, ['AM', 'PM']]);
  expect([de.twelve, de.state.text]).toEqual([false, { hour: '00', minute: '05' }]);
  expect(us.marks.map((m) => m.label).slice(0, 3)).toEqual(['12', '1', '2']);
  expect([de.marks.length, de.marks[0]!.label, de.marks[12]!.label, de.marks[23]!.label]).toEqual([24, '00', '12', '23']);
});

test('press on the dial: hours keep the half of the day, minutes in steps of five unless dragged', () => {
  const c = create();
  press(c, 3 / 12); expect(c.draft).toBe('15:30');
  press(c, 0); expect(c.draft).toBe('12:30');
  c.show('minute');
  press(c, 13 / 60); expect(c.draft).toBe('12:15');
  press(c, 13 / 60, 0.4, true); expect(c.draft).toBe('12:13');
  press(c, 59.6 / 60, 0.4, true); expect(c.draft).toBe('12:00');
});

test('24 hours: two rings', () => {
  const c = create('09:00', 'de');
  press(c, 3 / 12, 101 / 256); expect(c.draft).toBe('03:00');
  press(c, 3 / 12, 69 / 256); expect(c.draft).toBe('15:00');
  expect(c.hand).toMatchObject({ angle: 90, y: 50 });
  press(c, 0, 101 / 256); expect(c.draft).toBe('00:00');
});

test('half of the day', () => {
  const c = create('12:10');
  c.setPeriod('am'); expect([c.draft, c.period]).toEqual(['00:10', 'am']);
  c.setPeriod('pm'); expect(c.draft).toBe('12:10');
  const limited = create('09:00', 'en-US', '08:00', '11:00');
  expect(limited.hasPeriod('pm')).toBe(false);
  limited.setPeriod('pm'); expect(limited.draft).toBe('09:00');
});

test('steps continue at the other end', () => {
  const c = create('23:58', 'de');
  c.step(1); expect(c.draft).toBe('00:58');
  c.step(-3); expect(c.draft).toBe('21:58');
  c.show('minute'); c.step(5); expect(c.draft).toBe('21:03');
});

test('limits: starts, moves and stays within them', () => {
  const c = create('06:00', 'de', '08:30', '10:15');
  expect(c.draft).toBe('08:30');
  c.step(-1); expect(c.draft).toBe('10:15');
  c.step(1); expect(c.draft).toBe('08:30');
  expect(c.marks.filter((m) => !m.disabled).map((m) => m.value)).toEqual([8, 9, 10]);
  c.show('minute');
  c.set(10); expect(c.draft).toBe('08:30');
  c.step(-1); expect(c.draft).toBe('08:59');
  expect(create('09:00', 'de', '10:00', '08:00').canConfirm).toBe(false);
});

test('typing: a time only from possible numbers', () => {
  const c = create();
  c.type('hour', '7'); expect([c.draft, c.state.text.hour]).toEqual(['19:30', '7']);
  c.complete('hour'); expect(c.state.text.hour).toBe('07');
  c.type('hour', '13'); expect([c.draft, c.valid('hour'), c.canConfirm]).toEqual(['', false, false]);
  c.setPeriod('am'); expect(c.state.text.hour).toBe('13');
  c.type('hour', '12'); expect(c.draft).toBe('00:30');
  c.type('minute', '6x'); expect(c.draft).toBe('00:06');
  c.type('minute', '60'); expect(c.canConfirm).toBe(false);
  c.type('minute', ''); expect(c.draft).toBe('');
});

test('starts at the value, otherwise at the current time, and begins anew when the value changes', () => {
  const c = new TimePickerBehavior(undefined, now);
  c.configure({ locale: 'de' });
  expect([c.state.value, c.draft]).toEqual(['', '09:40']);
  c.configure({ value: '17:05' });
  c.show('minute'); c.step(1);
  expect(c.draft).toBe('17:06');
  c.configure({ disabled: false });
  expect([c.draft, c.state.unit]).toEqual(['17:06', 'minute']);
  c.configure({ value: '08:15' });
  expect([c.draft, c.state.unit]).toEqual(['08:15', 'hour']);
  c.configure({ value: '25:00', min: 'noon' });
  expect([c.state.value, c.state.min, c.draft]).toEqual(['', '', '09:40']);
});

test('a draft until OK, Cancel keeps the value', () => {
  const react = mock(), c = new TimePickerBehavior(react, now);
  c.configure({ value: '14:30', locale: 'de' });
  c.step(2);
  expect([c.state.value, c.draft]).toEqual(['14:30', '16:30']);
  react.mockClear();
  c.cancel();
  expect([c.state.value, react.mock.calls.flat()]).toEqual(['14:30', ['cancel']]);
  react.mockClear();
  c.accept();
  expect([c.state.value, react.mock.calls.flat()]).toEqual(['16:30', ['input', 'change']]);
});

test('OK only within the limits and while enabled; the note names the limit', () => {
  const c = create('09:00', 'en-US', '08:00', '18:00');
  c.state.unit = 'minute';
  c.type('hour', '7');
  expect([c.draft, c.canConfirm, c.beyond(c.draft)]).toEqual(['07:00', false, { code: 'before', limit: '8:00 AM' }]);
  c.type('hour', '9');
  expect(c.canConfirm).toBe(true);
  c.configure({ disabled: true });
  expect(c.canConfirm).toBe(false);
});
