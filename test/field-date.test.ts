import { expect, mock, test } from 'bun:test';
import { FieldDateBehavior, addDays, addMonths, isDate } from '../components/controls/field-date/behavior';
import { en } from '../components/shared/messages';

const now = () => new Date(2025, 4, 14, 23, 30);
function create(locale = 'en-US') {
  const react = mock(), b = new FieldDateBehavior(react, now);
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

// Verifies: CMP-read-only-and-hints
test('read-only: the calendar does not open, a choice is not taken, open closes (CMP-read-only-and-hints)', () => {
  const { b } = create();
  b.configure({ value: '2025-05-14' });
  b.open();
  b.configure({ readOnly: true });
  expect(b.state.open).toBe(false);
  b.open(); b.input('05/20/2025');
  expect(b.state).toMatchObject({ open: false, value: '2025-05-14' });
});
