import { expect, mock, test } from 'bun:test';
import { DateFieldBehavior, addDays, addMonths, isDate } from '../components/controls/date-field/behavior';
import { en } from '../components/shared/messages';

const now = () => new Date(2025, 4, 14, 23, 30);
function create(locale = 'en-US') {
  const react = mock(), b = new DateFieldBehavior(react, now);
  b.configure({ locale });
  return { b, events: () => react.mock.calls.flat().filter(Boolean) };
}

test('isDate: only days that exist', () => {
  for (const good of ['2024-02-29', '0001-01-01', '9999-12-31']) expect(isDate(good)).toBe(true);
  for (const bad of ['', '2025-02-29', '2025-13-01', '2025-1-1', '0000-01-01', 'today']) expect(isDate(bad)).toBe(false);
});

test('days and months: ends of months, leap years, first and last year', () => {
  expect(addDays('2024-02-28', 2)).toBe('2024-03-01');
  expect(addDays('9999-12-31', 7)).toBe('9999-12-31');
  expect(addMonths('2025-01-31', 1)).toBe('2025-02-28');
  expect(addMonths('2024-02-29', -12)).toBe('2023-02-28');
  expect(addMonths('0099-12-15', 1)).toBe('0100-01-15');
  expect(addMonths('0001-01-05', -1)).toBe('0001-01-01');
  expect(addMonths('9999-12-05', 1)).toBe('9999-12-31');
});

test('text follows the locale, the value does not', () => {
  for (const [locale, text, hint] of [['en-US', '05/14/2025', 'MM/DD/YYYY'], ['de', '14.05.2025', 'DD.MM.YYYY'], ['fa', undefined, undefined], ['no such locale', '05/14/2025', 'MM/DD/YYYY']] as const) {
    const { b } = create(locale);
    b.configure({ value: '2025-05-14' });
    if (text) expect([b.state.text, b.hint(en.dateFields)]).toEqual([text, hint]);
    b.input(b.state.text);
    expect(b.state.value).toBe('2025-05-14');
  }
  const { b } = create();
  b.configure({ value: '2025-05-14' }); b.configure({ locale: 'de' });
  expect(b.state.text).toBe('14.05.2025');
});

test('typing: a value only for complete dates, short forms on commit', () => {
  const { b, events } = create('de');
  b.input('3.6.');
  expect(b.state.value).toBe('');
  b.input('3.6.25');
  expect(b.state.value).toBe('');
  expect(events()).toEqual([]);
  b.commit(); b.commit();
  expect(b.state).toMatchObject({ value: '2025-06-03', text: '03.06.2025', error: null });
  expect(events()).toEqual(['input', 'change']);
  for (const [text, value] of [['1.2.', '2025-02-01'], ['1.2.46', '1946-02-01'], ['1.2.45', '2045-02-01'], ['2024-12-24', '2024-12-24'], ['31.2.2025', ''], ['1. Mai 2025', '']] as const) {
    b.input(text); b.commit();
    expect(b.state.value).toBe(value);
  }
  expect(b.state).toMatchObject({ text: '1. Mai 2025', error: { code: 'format' } });
});

test('limits and required are shown after commit, reset clears them', () => {
  const { b } = create();
  b.configure({ min: '2025-05-10', max: '2025-06-20', required: true });
  expect([b.problem, b.state.error]).toEqual([{ code: 'required' }, null]);
  b.input('05/09/2025'); b.commit();
  expect(b.state).toMatchObject({ value: '2025-05-09', error: { code: 'before', limit: '05/10/2025' } });
  b.input('6/21/2025');
  expect(b.state.error).toEqual({ code: 'after', limit: '06/20/2025' });
  b.reset('');
  expect(b.state).toMatchObject({ value: '', text: '', error: null });
});

test('calendar opens at the value, otherwise today, always within the limits', () => {
  const { b } = create();
  b.open();
  expect(b.state.active).toBe('2025-05-14');
  b.close(); b.configure({ min: '2025-07-01' }); b.open();
  expect(b.state.active).toBe('2025-07-01');
  b.close(); b.configure({ value: '2025-08-05' }); b.open();
  expect(b.state.active).toBe('2025-08-05');
});

test('weeks: six rows, first day of the week from the locale', () => {
  const { b } = create('de');
  b.configure({ value: '2025-05-14' }); b.open();
  expect(b.weeks).toHaveLength(6);
  // 2025-05-01 was a Thursday.
  expect(b.weeks[0]!.map((d) => (d && !d.outside ? d.day : 0))).toEqual([0, 0, 0, 1, 2, 3, 4]);
  expect(b.weekdays.map((d) => d.long)[0]).toBe('Montag');
  b.configure({ locale: 'en-US' });
  expect(b.weeks[0]!.map((d) => (d && !d.outside ? d.day : 0))).toEqual([0, 0, 0, 0, 1, 2, 3]);
  expect(b.weekdays.map((d) => d.long)[0]).toBe('Sunday');
  expect(b.weeks.flat().filter((d) => !d!.outside)).toHaveLength(31);
  expect(b.weeks[0]![0]).toEqual({ date: '2025-04-27', day: 27, disabled: false, outside: true });
  b.close(); b.configure({ value: '0001-01-01' });
  expect(b.weeks[0]!.filter((d) => !d)).toHaveLength(1);
});

test('moving stays within the limits', () => {
  const { b } = create('de');
  b.configure({ value: '2025-05-14', min: '2025-05-05', max: '2025-06-20' }); b.open();
  b.moveInWeek(1); expect(b.state.active).toBe('2025-05-18');
  b.moveInWeek(-1); expect(b.state.active).toBe('2025-05-12');
  b.move(-7); b.move(-7); expect(b.state.active).toBe('2025-05-05');
  expect([b.canMove(-1), b.canMove(1)]).toEqual([false, true]);
  b.moveMonths(12); expect(b.state.active).toBe('2025-06-20');
  expect(b.canMove(1)).toBe(false);
});

test('pick closes and reports once, days beyond the limits cannot be chosen', () => {
  const { b, events } = create();
  b.configure({ max: '2025-05-20' }); b.open();
  b.pick('2025-05-21');
  expect(b.state).toMatchObject({ open: true, value: '' });
  b.pick('2025-05-20');
  expect(b.state).toMatchObject({ open: false, value: '2025-05-20', text: '05/20/2025' });
  expect(events()).toEqual(['input', 'change']);
});

test('own error first; disabled closes and does not react; a wrong value counts as none', () => {
  const { b, events } = create();
  b.configure({ customError: 'Closed on this day', value: 'tomorrow' });
  expect(b.state).toMatchObject({ value: '', error: { code: 'custom', message: 'Closed on this day' } });
  b.open(); b.configure({ disabled: true });
  expect(b.state).toMatchObject({ open: false, error: null });
  b.open(); b.input('05/14/2025'); b.pick('2025-05-14');
  expect(b.state).toMatchObject({ open: false, value: '' });
  expect(events()).toEqual([]);
});

test('a selected day is a draft until it is confirmed', () => {
  const { b, events } = create();
  b.open();
  expect([b.canConfirm, b.headline]).toEqual([false, '']);
  b.select('2025-06-01');
  expect(b.state).toMatchObject({ open: true, value: '', draft: '2025-06-01', active: '2025-06-01' });
  expect(b.headline).toBe('Sun, Jun 1');
  b.close(); b.open();
  expect(b.state.draft).toBe('');
  b.select('2025-06-01'); b.confirm();
  expect(b.state).toMatchObject({ open: false, value: '2025-06-01' });
  expect(events()).toEqual(['input', 'change']);
});

test('an open calendar follows typing', () => {
  const { b } = create();
  b.open(); b.input('07/04/2026');
  expect(b.state).toMatchObject({ active: '2026-07-04', draft: '2026-07-04' });
});

test('menus: months and years within the limits, then the days again', () => {
  const { b } = create();
  b.configure({ value: '2025-05-31', min: '2024-03-01', max: '2025-06-20' }); b.open();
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
