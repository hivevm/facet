import { expect, mock, test } from 'bun:test';
import { CHANNELS, ColorPickerBehavior, MODELS, fromModel, toModel } from '../components/shared/pickers/color-picker/behavior';

const events = (react: ReturnType<typeof mock>) => react.mock.calls.flat().filter(Boolean);
const round = (values: number[]) => values.map((v) => Math.round(v));

test('at first no color, the sliders of HSV at black', () => {
  expect(new ColorPickerBehavior().state).toEqual({ value: '', draft: '', model: 'hsv', values: [0, 0, 0], disabled: false });
});

test('the four models, there and back', () => {
  expect(MODELS.map((m) => CHANNELS[m].map((c) => `${c.name}:${c.max}`))).toEqual([
    ['hue:360', 'saturation:100', 'brightness:100'],
    ['red:255', 'green:255', 'blue:255'],
    ['hue:360', 'saturation:100', 'lightness:100'],
    ['cyan:100', 'magenta:100', 'yellow:100', 'black:100'],
  ]);
  expect(round(toModel('rgb', '#6750a4', []))).toEqual([103, 80, 164]);
  expect(round(toModel('hsl', '#ff0000', []))).toEqual([0, 100, 50]);
  expect(round(toModel('hsl', '#6750a4', []))).toEqual([256, 34, 48]);
  expect(round(toModel('cmyk', '#ff8000', []))).toEqual([0, 50, 100, 0]);
  expect(round(toModel('hsv', '#0000ff', []))).toEqual([240, 100, 100]);
  expect([fromModel('hsl', [120, 100, 25]), fromModel('cmyk', [100, 0, 0, 50]), fromModel('rgb', [1, 2, 255]), fromModel('hsv', [360, 100, 100])])
    .toEqual(['#008000', '#008080', '#0102ff', '#ff0000']);
  for (const hex of ['#000000', '#ffffff', '#6750a4', '#12ab9f', '#808080']) {
    for (const model of MODELS) expect([model, fromModel(model, toModel(model, hex, []))]).toEqual([model, hex]);
  }
});

test('a color from the field moves the sliders and starts the draft, without a reaction', () => {
  const react = mock(), b = new ColorPickerBehavior(react);
  b.configure({ value: '#0000FF' });
  expect(b.state).toMatchObject({ value: '#0000ff', draft: '#0000ff', values: [240, 100, 100] });
  b.configure({ value: 'red' });
  expect(b.state).toMatchObject({ value: '', draft: '', values: [240, 100, 100] });
  expect(events(react)).toEqual([]);
});

test('a draft until OK, Cancel gives it up', () => {
  const react = mock(), b = new ColorPickerBehavior(react);
  b.configure({ value: '#0000ff' });
  b.pick(2, 50);
  expect(b.state).toMatchObject({ value: '#0000ff', draft: '#000080' });
  expect(events(react)).toEqual([]);
  b.accept();
  expect(events(react)).toEqual(['change']);
  b.pick(2, 10); b.cancel();
  expect(events(react)).toEqual(['change', 'cancel']);
  b.start();
  expect(b.state).toMatchObject({ draft: '#0000ff', values: [240, 100, 100] });
});

test('without a color, OK only once a slider moved', () => {
  const b = new ColorPickerBehavior();
  expect(b.canConfirm).toBe(false);
  b.pick(1, 0);
  expect([b.canConfirm, b.state.draft]).toEqual([true, '#000000']);
});

test('switching the model keeps the color; the values stay within their limits', () => {
  const b = new ColorPickerBehavior();
  b.configure({ value: '#6750a4' });
  b.show('rgb');
  expect(round(b.state.values)).toEqual([103, 80, 164]);
  b.pick(0, 999);
  expect(b.state.draft).toBe('#ff50a4');
  b.pick(1, -5);
  expect(b.state.draft).toBe('#ff00a4');
  b.show('cmyk');
  expect(round(b.state.values)).toEqual([0, 100, 36, 0]);
  b.pick(3, 100);
  expect(b.state.draft).toBe('#000000');
  b.show('hsv');
  b.start();
  expect(b.state).toMatchObject({ model: 'hsv', draft: '#6750a4' });
});

test('hue and saturation survive grey and black, also from HSV to HSL', () => {
  const b = new ColorPickerBehavior();
  b.configure({ value: '#0000ff' });
  b.pick(2, 0);
  expect(b.state.draft).toBe('#000000');
  b.pick(2, 100);
  expect(b.state.draft).toBe('#0000ff');
  b.pick(1, 0); b.pick(1, 100);
  expect(b.state.draft).toBe('#0000ff');
  b.pick(1, 0); b.show('hsl');
  expect(round(b.state.values)).toEqual([240, 0, 100]);
  b.configure({ value: '#808080' });
  expect(round(b.state.values)).toEqual([240, 0, 50]);
});

test('disabled: the sliders do not move, no OK', () => {
  const react = mock(), b = new ColorPickerBehavior(react);
  b.configure({ value: '#ff0000', disabled: true });
  b.pick(2, 10); b.accept();
  expect(b.state.draft).toBe('#ff0000');
  expect(events(react)).toEqual([]);
});
