import { expect, mock, test } from 'bun:test';
import { Contrast } from '@material/material-color-utilities';
import { ThemeEditorBehavior, type ThemeScheme } from '../components/others/theme-editor/behavior';
import { colorOf, derive, lch, tonalPalette, tone } from '../components/shared/tones';
import { imageColors } from '../components/shared/image-colors';
import { readCss } from '../catalog/themes/common';
import material from '../components/others/theme-editor/spec/design.json';
import compact from '../components/others/theme-editor/spec/design.compact.json';
import carbon from '../components/others/theme-editor/spec/design.carbon.json';
import { themeFile } from '../build/places';

const schemes = { material: material.scheme as unknown as ThemeScheme, compact: compact.scheme as unknown as ThemeScheme,
  carbon: carbon.scheme as unknown as ThemeScheme };
const COLORS = ['#6750a4', '#006a6a', '#ffff00', '#ff0000', '#00ff00', '#0000ff', '#000000', '#ffffff', '#808080', '#c15f3c'];

function create(scheme: ThemeScheme = schemes.material) {
  const react = mock(), b = new ThemeEditorBehavior(react);
  b.configure({ scheme });
  react.mockClear();
  return { b, events: () => react.mock.calls.flat().filter(Boolean) };
}

// Verifies: DSGN-theme-editor
test('the scheme of every design names the palette and tone of every role, as its theme file', async () => {
  for (const [design, scheme] of Object.entries(schemes)) {
    const file = readCss(await Bun.file(themeFile('.', design)).text());
    expect(Object.keys(scheme.roles)).toEqual(Object.keys(file));
    for (const [role, [palette, light, dark]] of Object.entries(scheme.roles)) {
      expect([`${palette} ${light}`, `${palette} ${dark}`]).toEqual(file[role]!.references);
      expect(Object.keys(scheme.palettes)).toContain(palette);
    }
    for (const { key } of Object.values(scheme.palettes)) expect(Object.keys(scheme.roles)).toContain(key);
  }
  expect(Object.keys(schemes.material.palettes)).toHaveLength(8);
  expect(Object.keys(schemes.compact.palettes)).toHaveLength(5);
  expect(Object.keys(schemes.carbon.palettes)).toHaveLength(5);
});

test('carbon: a step of the IBM palette stands for its tone, from white to dark', () => {
  const b = create(schemes.carbon).b;
  expect(b.steps).toEqual([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
  b.choose('gray', '#8d8d8d');
  expect(b.roles.background).toEqual(['#ffffff', b.palette('gray')!(7)]);
  expect(Math.abs(tone(b.roles['border-strong']![0]) - 59)).toBeLessThan(1);
  expect(create().b.steps).toEqual([100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0]);
});

test('a tonal palette keeps the tone and the hue, from white to black', () => {
  for (const color of COLORS) {
    const palette = tonalPalette(color), { h, c } = lch(color);
    expect([palette(100), palette(0)]).toEqual(['#ffffff', '#000000']);
    for (const t of [95, 90, 80, 60, 50, 40, 30, 20, 10, 4]) {
      expect(Math.abs(tone(palette(t)) - t)).toBeLessThan(0.6);
      // Hue only where there is enough chroma to see it.
      const own = lch(palette(t));
      if (c > 10 && own.c > 10) expect(Math.abs(((own.h - h + 540) % 360) - 180)).toBeLessThan(6);
    }
  }
  expect(colorOf(50, 0, 0)).toBe(tonalPalette('#777777')(50));
});

test('the neutral palettes keep their chroma low', () => {
  const b = create().b;
  b.choose('neutral', '#ff0000');
  for (const t of [90, 50, 20]) expect(lch(b.palette('neutral')!(t)).c).toBeLessThan(17);
  b.choose('primary', '#ff0000');
  expect(lch(b.palette('primary')!(50)).c).toBeGreaterThan(40);
});

test('text and controls keep their contrast with every own color, light and dark', () => {
  const pairs = {
    material: [['primary', 'on-primary', 4.5], ['primary-container', 'on-primary-container', 4.5], ['secondary-container', 'on-secondary-container', 4.5],
      ['tertiary', 'on-tertiary', 4.5], ['error', 'on-error', 4.5], ['surface', 'on-surface', 4.5], ['surface', 'on-surface-variant', 4.5],
      ['surface-container-highest', 'on-surface', 4.5], ['surface', 'outline', 3], ['surface', 'primary', 3], ['inverse-surface', 'inverse-on-surface', 4.5]],
    compact: [['surface', 'on-surface', 4.5], ['surface', 'on-surface-muted', 4.5], ['fill', 'on-surface', 4.5], ['accent-strong', 'on-accent', 4.5],
      ['accent', 'on-accent', 3], ['surface', 'accent', 3], ['surface', 'outline-strong', 3], ['surface', 'error', 4.5], ['error-strong', 'on-error', 4.5]],
    carbon: [['background', 'text-primary', 4.5], ['background', 'text-secondary', 4.5], ['field', 'text-primary', 4.5], ['layer-accent', 'text-primary', 4.5],
      ['button-primary', 'text-on-color', 4.5], ['button-danger-primary', 'text-on-color', 4.5], ['background', 'interactive', 3], ['background', 'border-strong', 3], ['background', 'text-error', 4.5],
      ['background-inverse', 'text-inverse', 4.5]],
  } as const;
  for (const [design, scheme] of Object.entries(schemes)) for (const color of COLORS) {
    const b = create(scheme).b;
    for (const palette of b.palettes) b.choose(palette, color);
    const roles = b.roles;
    for (const [a, c, least] of pairs[design as keyof typeof pairs]) for (const mode of [0, 1]) {
      expect(Contrast.ratioOfTones(tone(roles[a]![mode]!), tone(roles[c]![mode]!))).toBeGreaterThan(least - 0.1);
    }
  }
});

test('choose reports input while the color changes and change when it is done', () => {
  const { b, events } = create();
  b.choose('primary', '#006A6A');
  b.choose('primary', '#006a6a');
  b.choose('primary', '#005050', true);
  b.choose('primary', '#005050', true);
  expect(b.state.colors).toEqual({ primary: '#005050' });
  expect(events()).toEqual(['input', 'input', 'change']);
});

test('only the roles of own colors change, reset returns them to the theme', () => {
  const { b, events } = create();
  b.choose('tertiary', '#ff0000', true);
  expect(Object.keys(b.roles)).toEqual(Object.entries(schemes.material.roles).filter(([, [p]]) => p === 'tertiary').map(([r]) => r));
  expect(b.declarations['--md-sys-color-tertiary']).toMatch(/^light-dark\(#[0-9a-f]{6}, #[0-9a-f]{6}\)$/);
  expect(b.declarations['--md-sys-color-tertiary-fixed']).toMatch(/^#[0-9a-f]{6}$/);
  expect(b.css).toContain(':root {\n  --md-sys-color-tertiary: light-dark(');
  b.choose('error', '#00ff00', true);
  b.reset('tertiary');
  expect(b.state.colors).toEqual({ error: '#00ff00' });
  b.reset();
  b.reset();
  expect([b.state.colors, b.css]).toEqual([{}, '']);
  expect(events()).toEqual(['input', 'change', 'input', 'change', 'input', 'change', 'input', 'change']);
});

test('configure takes known palettes and valid colors only, without reporting', () => {
  const { b, events } = create(schemes.compact);
  b.configure({ colors: { accent: '#ABCDEF', primary: '#000000', neutral: 'red' } });
  expect(b.state.colors).toEqual({ accent: '#abcdef' });
  b.choose('accent', '#abcdef', true);
  b.choose('unknown', '#000000');
  b.choose('error', 'blue');
  expect(events()).toEqual([]);
});

test('disabled: does not react', () => {
  const { b, events } = create();
  b.configure({ colors: { primary: '#000000' }, disabled: true });
  b.choose('secondary', '#ffffff', true);
  b.reset();
  expect([b.state.colors, events()]).toEqual([{ primary: '#000000' }, []]);
});

// Verifies: DSGN-theme-editor
test('a source color derives every palette with a rule, error keeps its color', () => {
  const { b, events } = create();
  b.choose('error', '#00ff00');
  b.derive('#006A6A', true);
  const { colors } = b.state;
  expect(Object.keys(colors).sort()).toEqual(['error', 'neutral', 'neutral-variant', 'primary', 'secondary', 'tertiary']);
  expect([colors.primary, colors.error, b.state.source]).toEqual(['#006a6a', '#00ff00', '#006a6a']);
  const source = lch('#006a6a'), turn = (h: number) => ((h - source.h + 540) % 360) - 180;
  expect(Math.abs(turn(lch(colors.secondary!).h))).toBeLessThan(3);
  expect(Math.abs(turn(lch(colors.tertiary!).h) - 60)).toBeLessThan(3);
  expect(lch(colors.secondary!).c).toBeCloseTo(16, 0);
  expect(lch(colors.neutral!).c).toBeCloseTo(6, 0);
  expect(events()).toEqual(['input', 'input', 'change']);
  // Changing a derived palette on its own leaves the source.
  b.choose('secondary', '#123456', true);
  expect(b.state.source).toBeUndefined();
});

test('a gray source color gives gray palettes', () => {
  const { b } = create();
  b.derive('#808080');
  for (const name of b.derived) expect(lch(b.state.colors[name]!).c).toBeLessThan(5);
});

test('compact derives accent and the tint of its grays', () => {
  const { b } = create(schemes.compact);
  b.derive('#c15f3c');
  expect(b.state.colors).toEqual({ accent: '#c15f3c', neutral: derive('#c15f3c', { chroma: 6 }) });
});

const image = (...parts: [color: string, pixels: number][]) => new Uint8ClampedArray(parts.flatMap(([color, n]) => {
  const v = parseInt(color.slice(1), 16);
  return Array.from({ length: n }, () => [(v >> 16) & 255, (v >> 8) & 255, v & 255, 255]).flat();
}));

test('the colors of an image: the largest colorful areas first, distinct hues, no grays', () => {
  const colors = imageColors(image(['#ffffff', 5000], ['#1565c0', 3000], ['#c62828', 1500], ['#1976d2', 500], ['#2e7d32', 400]));
  expect(colors).toHaveLength(3);
  expect(lch(colors[0]!).h).toBeCloseTo(lch('#1565c0').h, -1);
  for (const [i, color] of colors.entries()) for (const other of colors.slice(i + 1)) {
    expect(180 - Math.abs(Math.abs(lch(color).h - lch(other).h) - 180)).toBeGreaterThan(15);
  }
  expect(imageColors(image(['#202020', 10], ['#909090', 90]))).toEqual(['#909090']);
  expect(imageColors(new Uint8ClampedArray([255, 0, 0, 0]))).toEqual([]);
});

test('suggest offers the colors of an image and derives from the best one', () => {
  const { b, events } = create();
  b.suggest(['#1565C0', '#c62828', 'nope']);
  expect(b.state.suggestions).toEqual(['#1565c0', '#c62828']);
  expect([b.state.source, b.state.colors.primary]).toEqual(['#1565c0', '#1565c0']);
  expect(events()).toEqual(['input', 'change']);
  b.reset();
  expect(b.state.source).toBeUndefined();
});
