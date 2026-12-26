import { expect, mock, test } from 'bun:test';
import { ColorPickerBehavior } from '../components/shared/pickers/color-picker/behavior';

const events = (react: ReturnType<typeof mock>) => react.mock.calls.flat().filter(Boolean);

test('at first no color, the sliders at black', () => {
  expect(new ColorPickerBehavior().state).toEqual({ value: '', hsv: { h: 0, s: 0, v: 0 }, disabled: false });
});

test('a color from the application moves the sliders, without an event', () => {
  const react = mock(), b = new ColorPickerBehavior(react);
  b.configure({ value: '#0000FF' });
  expect(b.state).toMatchObject({ value: '#0000ff', hsv: { h: 240, s: 100, v: 100 } });
  b.configure({ value: 'red' });
  expect(b.state).toMatchObject({ value: '', hsv: { h: 240, s: 100, v: 100 } });
  expect(events(react)).toEqual([]);
});

test('sliders: input on every new color, change on release', () => {
  const react = mock(), b = new ColorPickerBehavior(react);
  b.configure({ value: '#0000ff' });
  b.pick({ v: 50 });
  expect(b.state.value).toBe('#000080');
  b.pick({ v: 50 });
  b.commit(); b.commit();
  expect(events(react)).toEqual(['input', 'change']);
  b.pick({ v: 100 }); b.pick({ v: 50 }); b.commit();
  expect(events(react)).toEqual(['input', 'change', 'input', 'input']);
});

test('hue and saturation survive grey and black', () => {
  const b = new ColorPickerBehavior();
  b.configure({ value: '#0000ff' });
  b.pick({ v: 0 });
  expect(b.state.value).toBe('#000000');
  b.pick({ v: 100 });
  expect(b.state.value).toBe('#0000ff');
  b.pick({ s: 0 }); b.pick({ s: 100 });
  expect(b.state.value).toBe('#0000ff');
  b.configure({ value: '#808080' });
  expect(b.state.hsv).toMatchObject({ h: 240, s: 0 });
});

test('disabled: the sliders do not move', () => {
  const react = mock(), b = new ColorPickerBehavior(react);
  b.configure({ value: '#ff0000', disabled: true });
  b.pick({ v: 10 }); b.commit();
  expect(b.state.value).toBe('#ff0000');
  expect(events(react)).toEqual([]);
});
