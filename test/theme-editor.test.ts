import { expect, mock, test } from 'bun:test';
import { Contrast } from '@material/material-color-utilities';
import { ThemeEditorBehavior, type ThemeScheme } from '../components/theme-editor/behavior';
import { colorOf, lch, tonalPalette, tone } from '../components/shared/tones';
import { readCss } from '../catalog/themes/common';
import material from '../components/theme-editor/spec/design.json';
import compact from '../components/theme-editor/spec/design.compact.json';

const schemes = { material: material.scheme as unknown as ThemeScheme, compact: compact.scheme as unknown as ThemeScheme };
const COLORS = ['#6750a4', '#006a6a', '#ffff00', '#ff0000', '#00ff00', '#0000ff', '#000000', '#ffffff', '#808080', '#c15f3c'];

function create(scheme: ThemeScheme = schemes.material) {
  const react = mock(), b = new ThemeEditorBehavior(react);
  b.configure({ scheme });
  react.mockClear();
  return { b, events: () => react.mock.calls.flat().filter(Boolean) };
}

test('the scheme of every design names the palette and tone of every role, as its theme file', async () => {
  for (const [design, scheme] of Object.entries(schemes)) {
    const file = readCss(await Bun.file(`theme/${design}.css`).text());
    expect(Object.keys(scheme.roles)).toEqual(Object.keys(file));
    for (const [role, [palette, light, dark]] of Object.entries(scheme.roles)) {
      expect([`${palette} ${light}`, `${palette} ${dark}`]).toEqual(file[role]!.references);
      expect(Object.keys(scheme.palettes)).toContain(palette);
    }
    for (const { key } of Object.values(scheme.palettes)) expect(Object.keys(scheme.roles)).toContain(key);
  }
  expect(Object.keys(schemes.material.palettes)).toHaveLength(6);
  expect(Object.keys(schemes.compact.palettes)).toHaveLength(3);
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
      ['accent', 'on-accent', 3], ['surface', 'accent', 3], ['surface', 'outline-strong', 3], ['surface', 'error', 4.5]],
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
