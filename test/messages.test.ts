import { expect, test } from 'bun:test';
import { defineMessages, describe, en, messagesFor, onMessages } from '../components/shared/messages';
import { FieldDateBehavior } from '../components/controls/field-date/behavior';
import { FieldTimeBehavior } from '../components/controls/field-time/behavior';

test('English texts of the problems', () => {
  expect([
    describe(null, en),
    describe({ code: 'custom', message: 'Taken' }, en),
    describe({ code: 'required' }, en),
    describe({ code: 'tooLong', max: 2 }, en),
    describe({ code: 'format' }, en, 'MM/DD/YYYY'),
    describe({ code: 'before', limit: '05/10/2025' }, en),
    describe({ code: 'after', limit: '06/20/2025' }, en),
    describe({ code: 'pattern' }, en),
    describe({ code: 'pattern' }, en, 'lowercase letters and digits'),
  ]).toEqual(['', 'Taken', 'Required field', 'At most 2 characters', 'Format: MM/DD/YYYY', 'Not before 05/10/2025', 'Not after 06/20/2025',
    'Match the requested format', 'Match the requested format: lowercase letters and digits']);
});

// Verifies: ARCH-texts-and-languages, G-4
test('a language falls back to its base language, then to English', () => {
  defineMessages('xx', { required: 'Pflichtfeld', clear: 'Leeren' });
  defineMessages('xx-AT', { clear: 'Löschen' });
  expect(messagesFor('xx-at')).toMatchObject({ required: 'Pflichtfeld', clear: 'Löschen', close: 'Close' });
  expect(messagesFor('XX')).toMatchObject({ required: 'Pflichtfeld', clear: 'Leeren' });
  expect(messagesFor('yy')).toEqual(messagesFor('en'));
});

test('changes are added to a language and reported', () => {
  let calls = 0;
  const stop = onMessages(() => calls++);
  defineMessages('zz', { ok: 'Okay' });
  defineMessages('zz', { cancel: 'Abbruch' });
  stop();
  defineMessages('zz', { close: 'Zu' });
  expect(calls).toBe(2);
  expect(messagesFor('zz')).toMatchObject({ ok: 'Okay', cancel: 'Abbruch', close: 'Zu' });
});

test('the format of a date uses the names of the language, the order of the locale', () => {
  const date = new FieldDateBehavior();
  date.configure({ locale: 'de' });
  expect(date.hint({ day: 'TT', month: 'MM', year: 'JJJJ' })).toBe('TT.MM.JJJJ');
  date.configure({ locale: 'en-US' });
  expect(date.hint(en.dateFields)).toBe('MM/DD/YYYY');
  const time = new FieldTimeBehavior();
  time.configure({ locale: 'en-US' });
  expect(describe({ code: 'format' }, en, time.hint())).toBe('Format: 9:30 AM');
});
