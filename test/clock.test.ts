import { expect, test } from 'bun:test';
import { ClockBehavior } from '../components/controls/time-field/clock';

function create(value = '14:30', locale = 'en-US', min = '', max = '') {
  const c = new ClockBehavior();
  c.start(value, { min, max, locale });
  return c;
}
/** Press at the position of an hour of a clock with twelve hours. */
const press = (c: ClockBehavior, turn: number, distance = 0.4, exact = false) =>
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
  press(c, 3 / 12); expect(c.value).toBe('15:30');
  press(c, 0); expect(c.value).toBe('12:30');
  c.show('minute');
  press(c, 13 / 60); expect(c.value).toBe('12:15');
  press(c, 13 / 60, 0.4, true); expect(c.value).toBe('12:13');
  press(c, 59.6 / 60, 0.4, true); expect(c.value).toBe('12:00');
});

test('24 hours: two rings', () => {
  const c = create('09:00', 'de');
  press(c, 3 / 12, 101 / 256); expect(c.value).toBe('03:00');
  press(c, 3 / 12, 69 / 256); expect(c.value).toBe('15:00');
  expect(c.hand).toMatchObject({ angle: 90, y: 50 });
  press(c, 0, 101 / 256); expect(c.value).toBe('00:00');
});

test('half of the day', () => {
  const c = create('12:10');
  c.setPeriod('am'); expect([c.value, c.period]).toEqual(['00:10', 'am']);
  c.setPeriod('pm'); expect(c.value).toBe('12:10');
  const limited = create('09:00', 'en-US', '08:00', '11:00');
  expect(limited.hasPeriod('pm')).toBe(false);
  limited.setPeriod('pm'); expect(limited.value).toBe('09:00');
});

test('steps continue at the other end', () => {
  const c = create('23:58', 'de');
  c.step(1); expect(c.value).toBe('00:58');
  c.step(-3); expect(c.value).toBe('21:58');
  c.show('minute'); c.step(5); expect(c.value).toBe('21:03');
});

test('limits: starts, moves and stays within them', () => {
  const c = create('06:00', 'de', '08:30', '10:15');
  expect(c.value).toBe('08:30');
  c.step(-1); expect(c.value).toBe('10:15');
  c.step(1); expect(c.value).toBe('08:30');
  expect(c.marks.filter((m) => !m.disabled).map((m) => m.value)).toEqual([8, 9, 10]);
  c.show('minute');
  c.set(10); expect(c.value).toBe('08:30');
  c.step(-1); expect(c.value).toBe('08:59');
  expect(create('09:00', 'de', '10:00', '08:00').allowed).toBe(false);
});

test('typing: a time only from possible numbers', () => {
  const c = create();
  c.type('hour', '7'); expect([c.value, c.state.text.hour]).toEqual(['19:30', '7']);
  c.complete('hour'); expect(c.state.text.hour).toBe('07');
  c.type('hour', '13'); expect([c.value, c.valid('hour'), c.allowed]).toEqual(['', false, false]);
  c.setPeriod('am'); expect(c.state.text.hour).toBe('13');
  c.type('hour', '12'); expect(c.value).toBe('00:30');
  c.type('minute', '6x'); expect(c.value).toBe('00:06');
  c.type('minute', '60'); expect(c.allowed).toBe(false);
  c.type('minute', ''); expect(c.value).toBe('');
});
