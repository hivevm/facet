import { expect, test } from 'bun:test';
import { Contrast, Hct, argbFromHex } from '@material/material-color-utilities';
import { CONTRASTS, PALETTES, PRESETS, ROLES, STYLES, TONES, colors, palettes, parseTheme, toCss, type Style } from '../catalog/theme';

const baseline = await Bun.file('theme/material.css').text();
const names = (css: string) => [...css.matchAll(/--md-sys-color-([a-z-]+):/g)].map((m) => m[1]!);
const teal = PRESETS[0]!;
const tone = (hex: string) => Hct.fromInt(argbFromHex(hex)).tone;

test('baseline and computed themes define the same roles', () => {
  expect(names(baseline)).toEqual(ROLES);
  expect(names(toCss(teal))).toEqual(ROLES);
});

test('components use defined roles only', async () => {
  for (const component of ['button', 'icon-button', 'segmented-button', 'text-field', 'select', 'color-field', 'snackbar', 'checkbox', 'switch']) {
    const design = await Bun.file(`components/${component}/spec/design.json`).json();
    for (const variant of Object.values<Record<string, unknown>>({ ...design.variants, colors: design.colors ?? {} })) {
      for (const role of Object.values(variant)) if (typeof role === 'string') expect(ROLES).toContain(role);
    }
  }
});

test('labels are readable in every style, contrast and mode', () => {
  for (const preset of PRESETS) for (const style of Object.keys(STYLES) as Style[]) for (const [, contrast] of CONTRASTS) {
    const c = colors({ ...preset, style, contrast });
    for (const [bg, fg] of [['primary', 'on-primary'], ['secondary-container', 'on-secondary-container'], ['surface', 'on-surface']]) {
      for (const mode of [0, 1]) {
        expect(Contrast.ratioOfTones(tone(c[bg!]![mode]!), tone(c[fg!]![mode]!))).toBeGreaterThan(4.4);
      }
    }
  }
});

test('tonal palettes run from white to black and match the scheme', () => {
  for (const config of [undefined, teal]) for (const name of PALETTES) {
    expect(palettes(config)[name]).toHaveLength(TONES.length);
    expect([palettes(config)[name][0], palettes(config)[name].at(-1)]).toEqual(['#ffffff', '#000000']);
  }
  expect(palettes(teal).primary[TONES.indexOf(40)]).toBe(colors(teal).primary![0]);
  expect(palettes().primary[TONES.indexOf(40)]).toBe('#6750a4');
});

test('an own color changes its palette only', () => {
  const before = colors(teal), after = colors({ ...teal, overrides: { tertiary: '#b3261e' } });
  expect(after.tertiary).not.toEqual(before.tertiary!);
  expect(after.primary).toEqual(before.primary!);
});

test('stored themes are checked', () => {
  const theme = { ...teal, name: 'Mine', overrides: { error: '#ff0000' } };
  expect(parseTheme(theme)).toEqual(theme);
  expect(parseTheme({ ...theme, overrides: { error: 'red', other: '#ffffff' } })?.overrides).toEqual({});
  for (const bad of [null, 'x', {}, { ...theme, name: 'baseline' }, { ...theme, source: 'red' },
    { ...theme, style: 'toString' }, { ...theme, contrast: 9 }]) expect(parseTheme(bad)).toBeUndefined();
});
