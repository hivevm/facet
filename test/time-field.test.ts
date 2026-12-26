import { expect, mock, test } from 'bun:test';
import { TimeFieldBehavior } from '../components/controls/time-field/behavior';

function create(locale = 'en-US') {
  const react = mock(), b = new TimeFieldBehavior(react);
  b.configure({ locale });
  return { b, events: () => react.mock.calls.flat().filter(Boolean) };
}

test('text follows the locale', () => {
  const { b } = create();
  b.configure({ value: '14:05' });
  expect([b.state.text, b.hint()]).toEqual(['2:05 PM', '9:30 AM']);
  b.configure({ locale: 'de' });
  expect(b.state.text).toBe('14:05');
  // With or without the zero, depending on the version of the locale data.
  expect(b.hint()).toMatch(/^0?9:30$/);
});

test('typing: many ways to write a time', () => {
  const { b } = create();
  for (const [text, value] of [['9:30', '09:30'], ['930', '09:30'], ['1230', '12:30'], ['9.30 pm', '21:30'], ['12:15 am', '00:15'], ['12:15 PM', '12:15'],
    ['21:30', '21:30'], ['9 p.m.', '21:00'], ['7', '07:00'], ['14 Uhr', '14:00'], ['14h30', '14:30'], ['0:00', '00:00'],
    ['24:00', ''], ['13:00 pm', ''], ['9:60', ''], ['noon', '']] as const) {
    b.input(text); b.commit();
    expect([text, b.state.value]).toEqual([text, value]);
  }
  expect(b.state.error).toEqual({ code: 'format' });
});

test('an hour alone counts on commit only', () => {
  const { b, events } = create();
  b.input('9');
  expect(b.state.value).toBe('');
  b.commit();
  expect([b.state.value, events()]).toEqual(['09:00', ['input', 'change']]);
});

test('a time beyond the limits can be typed, but is an error', () => {
  const { b } = create();
  b.configure({ min: '09:00', max: '11:00' });
  b.input('10:07');
  expect([b.state.value, b.problem]).toEqual(['10:07', null]);
  b.input('11:01');
  expect(b.problem).toMatchObject({ code: 'after' });
});

test('without a time within the limits it does not open', () => {
  const { b } = create();
  b.configure({ min: '10:02', max: '10:01' }); b.open();
  expect(b.state.open).toBe(false);
  b.configure({ min: '10:01', max: '10:01' }); b.open();
  expect(b.state.open).toBe(true);
});

test('any time can be confirmed within the limits', () => {
  const { b, events } = create();
  b.configure({ max: '18:00' }); b.open();
  b.confirm('18:01'); expect(b.state.open).toBe(true);
  b.confirm('17:07');
  expect(b.state).toMatchObject({ open: false, value: '17:07', text: '5:07 PM' });
  expect(events()).toEqual(['input', 'change']);
});
