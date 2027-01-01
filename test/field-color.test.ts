import { expect, mock, test } from 'bun:test';
import { FieldColorBehavior, parseHex, toHex, toHsv } from '../components/controls/field-color/behavior';

const ZERO = { h: 0, s: 0, v: 0 };

test('hex and HSV convert both ways', () => {
  for (const hex of ['#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#00ffff', '#ff00ff', '#6750a4', '#93000a', '#808080', '#fe0102']) {
    expect(toHex(toHsv(hex, ZERO))).toBe(hex);
  }
  expect(toHsv('#0000ff', ZERO)).toEqual({ h: 240, s: 100, v: 100 });
  expect(toHex({ h: 360, s: 100, v: 100 })).toBe('#ff0000');
});

test('parseHex: optional #, upper case, nothing else', () => {
  expect(parseHex(' 6750A4 ')).toBe('#6750a4');
  for (const bad of ['', '#675', '#6750a', '#6750a4f', 'red', '#6750ag']) expect(parseHex(bad)).toBeUndefined();
});

test('typing: value and input only for complete colors, change on commit', () => {
  const react = mock(), b = new FieldColorBehavior(react);
  const events = () => react.mock.calls.flat();
  b.input('#ff');
  expect(b.state).toMatchObject({ value: '', text: '#ff', error: null });
  expect(events()).toEqual([]);
  b.input('FF0000');
  expect(b.state.value).toBe('#ff0000');
  b.commit(); b.commit();
  expect(b.state.text).toBe('#ff0000');
  expect(events()).toEqual(['input', 'change']);
});

test('wrong format is shown after commit, reset clears it', () => {
  const b = new FieldColorBehavior();
  b.input('#ff'); b.commit();
  expect(b.state).toMatchObject({ value: '', text: '#ff', error: { code: 'format' } });
  b.reset('#000000');
  expect(b.state).toMatchObject({ text: '#000000', error: null });
});

test('own error first; disabled closes and does not react', () => {
  const react = mock(), b = new FieldColorBehavior(react);
  b.configure({ customError: 'Taken' });
  expect(b.state.error).toEqual({ code: 'custom', message: 'Taken' });
  b.toggle();
  b.configure({ disabled: true });
  expect(b.state).toMatchObject({ open: false, error: null });
  b.toggle(); b.input('#ffffff'); b.choose('#808080');
  expect(b.state).toMatchObject({ open: false, value: '' });
  expect(react.mock.calls.flat()).toEqual([]);
});

test('empty at first: no color', () => {
  const b = new FieldColorBehavior();
  expect(b.state).toMatchObject({ value: '', text: '', error: null });
  b.configure({ value: 'red' });
  expect(b.state.value).toBe('');
});

// Verifies: CMP-fields-share-anatomy
test('text that is not a color empties the value', () => {
  const react = mock(), b = new FieldColorBehavior(react);
  b.configure({ value: '#0000ff' });
  b.input('#0000f');
  expect(b.state).toMatchObject({ value: '', text: '#0000f' });
  expect(react.mock.calls.flat().filter(Boolean)).toEqual(['input']);
  b.commit();
  expect(b.state.error).toEqual({ code: 'format' });
  expect(react.mock.calls.flat().filter(Boolean)).toEqual(['input', 'change']);
});

test('required: an error once the empty field was left', () => {
  const b = new FieldColorBehavior();
  b.configure({ required: true });
  expect(b.state.error).toBeNull();
  expect(b.problem).toEqual({ code: 'required' });
  b.commit();
  expect(b.state.error).toEqual({ code: 'required' });
  b.choose('#808080');
  expect(b.state).toMatchObject({ value: '#808080', text: '#808080', error: null });
});

test('OK in the picker: its color, completed, and the picker closes', () => {
  const react = mock(), b = new FieldColorBehavior(react);
  b.configure({ value: '#0000ff' });
  b.toggle();
  b.confirm('#ff0000');
  expect(b.state).toMatchObject({ value: '#ff0000', text: '#ff0000', open: false, touched: true });
  expect(react.mock.calls.flat().filter(Boolean)).toEqual(['input', 'change']);
});
