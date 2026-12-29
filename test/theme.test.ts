import { expect, test } from 'bun:test';
import { Contrast, Hct, argbFromHex } from '@material/material-color-utilities';
import { CONTRASTS, PALETTES, PRESETS, ROLES, STYLES, colors, palettes, references, parseTheme, toCss, type Style } from '../catalog/themes/material';

import { TONES, readCss } from '../catalog/themes/common';
import { ACCENTS, CARBON_BASELINE, CARBON_PALETTES, CARBON_PRESETS, CARBON_ROLES, PAIRINGS, carbonColors, carbonThemes, type Accent, type Pairing } from '../catalog/themes/carbon';
import { COMPACT_BASELINE, COMPACT_PALETTES, COMPACT_PRESETS, COMPACT_ROLES, NEUTRALS, compactColors, compactThemes, type Neutral } from '../catalog/themes/compact';

const baseline = await Bun.file('theme/material.css').text();
const names = (css: string) => [...css.matchAll(/--md-sys-color-([a-z-]+):/g)].map((m) => m[1]!);
const teal = PRESETS[0]!;
const tone = (hex: string) => Hct.fromInt(argbFromHex(hex)).tone;

test('baseline and computed themes define the same roles', () => {
  expect(names(baseline)).toEqual(ROLES);
  expect(names(toCss(teal))).toEqual(ROLES);
});

const compact = await Bun.file('theme/compact.css').text();

const compactRoles = [...compact.matchAll(/--h5-compact-([a-z-]+):/g)].map((m) => m[1]!);
const carbon = await Bun.file('theme/carbon.css').text();
const carbonRoles = [...carbon.matchAll(/--h5-carbon-([a-z-]+):/g)].map((m) => m[1]!);

// Verifies: DSGN-themes-and-presets, G-5
test('components use defined roles only', async () => {
  for (const path of new Bun.Glob('components/*/*/spec/design*.json').scanSync()) {
    const roles = path.endsWith('compact.json') ? compactRoles : path.endsWith('carbon.json') ? carbonRoles : ROLES;
    const design = await Bun.file(path).json();
    for (const variant of [...Object.values<Record<string, unknown>>({ ...design.variants, colors: design.colors ?? {} }),
      ...Object.values<Record<string, unknown>>(design.pressed ?? {}), ...Object.values<Record<string, unknown>>(design.unpressed ?? {}),
      ...Object.values<Record<string, Record<string, unknown>>>(design.tones ?? {}).flatMap((tone) => Object.values(tone))]) {
      for (const role of Object.values(variant)) if (typeof role === 'string') expect(roles).toContain(role);
    }
  }
});

test('compact: baseline and computed themes define the same roles', () => {
  expect(compactRoles).toEqual(COMPACT_ROLES);
  const css = compactThemes.toCss(COMPACT_PRESETS[0]!);
  expect([...css.matchAll(/--h5-compact-([a-z-]+):/g)].map((m) => m[1]!)).toEqual(COMPACT_ROLES);
});

// Verifies: ACC-wcag-aa-everywhere, ACC-wcag-in-the-framework, DSGN-compact-for-workspaces
test('compact: text and controls have enough contrast in every theme, light and dark', () => {
  const fixed = Object.fromEntries(COMPACT_ROLES.map((role) => {
    const hex = [...compact.match(new RegExp(`--h5-compact-${role}: ([^;]+)`))![1]!.matchAll(/#[0-9a-f]{6}/g)].map((m) => m[0]);
    return [role, [hex[0]!, hex.at(-1)!]];
  }));
  const accents = [...COMPACT_PRESETS.map((p) => p.accent), '#ffff00', '#000000', '#ffffff', '#ff0000'];
  const computed = accents.flatMap((accent) => (Object.keys(NEUTRALS) as Neutral[]).map((neutral) => compactColors({ name: '', accent, neutral })));
  // Text, lines and controls on each of the three surfaces (DSGN-compact-for-workspaces).
  const onSurfaces = (['sunken', 'surface', 'container'] as const).flatMap((s) => [
    ['on-surface', s, 4.5], ['on-surface-muted', s, 4.5], ['error', s, 4.5], ['outline-strong', s, 3], ['track', s, 3], ['accent', s, 3],
  ] as const);
  for (const theme of [fixed, ...computed]) for (const [a, b, least] of [
    ...onSurfaces, ['on-surface', 'fill', 4.5], ['on-surface-muted', 'fill', 4.5], ['on-surface', 'raised', 4.5],
    ['on-accent', 'accent-strong', 4.5], ['on-accent', 'accent', 3], ['on-accent', 'track', 3],
    // The neutral filled button (DSGN-compact-for-workspaces): the page in the color of the text.
    ['surface', 'on-surface', 4.5],
  ] as const) for (const mode of [0, 1]) expect(Contrast.ratioOfTones(tone(theme[a]![mode]!), tone(theme[b]![mode]!))).toBeGreaterThan(least);
});

test('compact: the theme file is the computed baseline', () => {
  const declarations = (css: string) => css.slice(css.indexOf(':root'));
  expect(declarations(compact)).toBe(declarations(compactThemes.toCss(COMPACT_BASELINE)));
});

test('compact: every color is a tone that the palettes show, but the surfaces and what stands out from them (DSGN-compact-for-workspaces)', () => {
  const between = ['sunken', 'surface', 'container', 'outline-strong', 'fill', 'track'];
  for (const [role, { references }] of Object.entries(readCss(compact))) if (!between.includes(role)) {
    for (const reference of references) expect(TONES).toContain(Number(reference.split(' ')[1]));
  }
});

// Verifies: DSGN-compact-for-workspaces
test('compact: the surfaces fall in light and rise in dark, in the order sunken, surface, container', () => {
  const tones = (role: string) => readCss(compact)[role]!.references.map((r) => Number(r.split(' ')[1]));
  const [sunken, surface, container] = ['sunken', 'surface', 'container'].map(tones) as [number[], number[], number[]];
  expect(sunken[0]! < surface[0]! && surface[0]! < container[0]!).toBe(true);
  expect(sunken[1]! < surface[1]! && surface[1]! < container[1]!).toBe(true);
});

// Verifies: DSGN-compact-for-workspaces
test('compact: the container follows the tint of every preset in light, two steps above the page, and its text keeps its contrast (issue #37)', () => {
  const tones = (role: string) => readCss(compact)[role]!.references.map((r) => Number(r.split(' ')[1]));
  // Below white, which has no tint: the steps of DSGN-compact-for-workspaces stay 2 apart.
  expect(['sunken', 'surface', 'container'].map((role) => tones(role)[0])).toEqual([95, 97, 99]);
  const ratio = (theme: Record<string, [string, string]>, a: string, b: string, mode: 0 | 1) => Contrast.ratioOfTones(tone(theme[a]![mode]), tone(theme[b]![mode]));
  for (const preset of [COMPACT_BASELINE, ...COMPACT_PRESETS]) {
    const colors = compactColors(preset);
    expect({ preset: preset.name, white: colors.container[0] === '#ffffff' }).toEqual({ preset: preset.name, white: false });
    // In light, at least the contrast that the text has on the page. In dark the container lies
    // above the page, as before; at least 4.5:1, see above.
    for (const text of ['on-surface', 'on-surface-muted']) {
      expect({ preset: preset.name, text, kept: ratio(colors, text, 'container', 0) >= ratio(colors, text, 'surface', 0) })
        .toEqual({ preset: preset.name, text, kept: true });
    }
  }
  // Presets whose grays differ differ in their container too.
  const container = (name: string) => compactColors(COMPACT_PRESETS.find((p) => p.name === name)!).container[0];
  expect(new Set(['Violet', 'Cobalt', 'Slate'].map(container)).size).toBe(3);
});

// Verifies: DSGN-themes-and-presets
test('theme files name palette and tone of every color, and they are right', () => {
  const themes = [
    { css: baseline, roles: ROLES, palettes: palettes(), names: PALETTES, exact: false },
    ...PRESETS.map((t) => ({ css: toCss(t), roles: ROLES, palettes: palettes(t), names: PALETTES, exact: true })),
    ...[COMPACT_BASELINE, ...COMPACT_PRESETS].map((t) => (
      { css: compactThemes.toCss(t), roles: COMPACT_ROLES, palettes: compactThemes.palettes(t), names: COMPACT_PALETTES, exact: true })),
    ...[CARBON_BASELINE, ...CARBON_PRESETS].map((t) => (
      { css: carbonThemes.toCss(t), roles: CARBON_ROLES, palettes: carbonThemes.palettes(t), names: CARBON_PALETTES, exact: true })),
  ];
  for (const { css, roles, palettes, names, exact } of themes) {
    const read = readCss(css);
    expect(Object.keys(read)).toEqual(roles);
    for (const { colors, references } of Object.values(read)) references.forEach((reference, i) => {
      const [name, number] = reference.split(' ') as [string, string];
      expect(names as readonly string[]).toContain(name);
      if (exact) expect(colors[i]!).toBe((palettes as Record<string, (tone: number) => string>)[name]!(Number(number)));
      // Google's fixed values are slightly off in places.
      else expect(Math.abs(tone(colors[i]!) - Number(number))).toBeLessThan(2.5);
    });
  }
});

test('references belong to the color in every style, contrast and mode', () => {
  for (const style of Object.keys(STYLES) as Style[]) for (const [, contrast] of CONTRASTS) {
    const config = { ...teal, style, contrast, overrides: { neutral: '#606060' } }, c = colors(config), from = references(config);
    for (const role of ROLES) for (const mode of [0, 1]) expect(Math.abs(tone(c[role]![mode]!) - Number(from[role]![mode]!.split(' ')[1]))).toBeLessThan(1);
  }
});

test('compact: stored themes are checked', () => {
  const theme = { name: 'Mine', accent: '#ff0000', neutral: 'cool' as const };
  expect(compactThemes.parse(theme)).toEqual(theme);
  for (const bad of [null, 'x', {}, { ...theme, name: 'baseline' }, { ...theme, name: 'Slate' }, { ...theme, accent: 'red' },
    { ...theme, neutral: 'toString' }, teal]) expect(compactThemes.parse(bad)).toBeUndefined();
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
    const palette = palettes(config)[name];
    expect([palette(100), palette(0)]).toEqual(['#ffffff', '#000000']);
    const lightness = TONES.map((t) => tone(palette(t)));
    expect(lightness).toEqual([...lightness].sort((a, b) => b - a));
  }
  expect(palettes(teal).primary(40)).toBe(colors(teal).primary![0]);
  expect(palettes().primary(40)).toBe('#6750a4');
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

test('carbon: baseline and computed themes define the same roles', () => {
  expect(carbonRoles).toEqual(CARBON_ROLES);
  expect([...carbonThemes.toCss(CARBON_PRESETS[0]!).matchAll(/--h5-carbon-([a-z-]+):/g)].map((m) => m[1]!)).toEqual(CARBON_ROLES);
});

test('carbon: the theme file is the computed baseline', () => {
  const declarations = (css: string) => css.slice(css.indexOf(':root'));
  expect(declarations(carbon)).toBe(declarations(carbonThemes.toCss(CARBON_BASELINE)));
});

test('carbon: text and controls have enough contrast with every accent and pair of themes, light and dark', () => {
  const themes = (Object.keys(ACCENTS) as Accent[]).flatMap((accent) => (Object.keys(PAIRINGS) as Pairing[]).map((pairing) => carbonColors({ name: '', accent, pairing })));
  const low: string[] = [];
  for (const theme of themes) for (const [a, b, least] of [
    ['text-primary', 'background', 4.5], ['text-secondary', 'background', 4.5], ['text-helper', 'background', 4.5], ['text-primary', 'layer', 4.5],
    ['text-primary', 'layer-accent', 4.5], ['text-primary', 'field', 4.5], ['text-on-color', 'button-primary', 4.5], ['text-on-color', 'button-secondary', 4.5],
    ['interactive', 'background', 3], ['border-strong', 'background', 3], ['border-strong', 'field', 2.5],
    ['toggle-off', 'background', 3], ['text-error', 'background', 4.5], ['support-error', 'background', 3], ['focus', 'background', 3],
    ['text-inverse', 'background-inverse', 4.5], ['link', 'background', 4.5],
  ] as const) for (const mode of [0, 1]) {
    const ratio = Contrast.ratioOfTones(tone(theme[a]![mode]!), tone(theme[b]![mode]!));
    if (ratio <= least) low.push(`${a} on ${b}, ${theme[b]![mode]}: ${ratio.toFixed(2)}`);
  }
  expect(low).toEqual([]);
});

test('carbon: stored themes are checked', () => {
  const theme = { name: 'Mine', accent: 'teal' as const, pairing: 'g10-g90' as const };
  expect(carbonThemes.parse(theme)).toEqual(theme);
  for (const bad of [null, 'x', {}, { ...theme, name: 'baseline' }, { ...theme, name: 'Purple' }, { ...theme, accent: 'red' },
    { ...theme, pairing: 'toString' }, teal]) expect(carbonThemes.parse(bad)).toBeUndefined();
});

// Verifies: CMP-buttons-and-toggles
test('icon button: the icon stands out from its container, off and on, in every design and theme, light and dark', async () => {
  type Look = { container?: string; icon: string; on?: boolean };
  const looks = (design: { variants: Record<string, Look>; pressed?: Record<string, Look>; unpressed?: Record<string, Look> }) => [
    ...Object.values(design.variants), ...Object.values(design.unpressed ?? {}), ...Object.values(design.pressed ?? {}).map((l) => ({ ...l, on: true }))];
  const spec = (name: string) => Bun.file(`components/actions/icon-button/spec/${name}.json`).json();
  const designs = [
    { looks: looks(await spec('design')), surface: 'surface',
      themes: PRESETS.flatMap((preset) => (Object.keys(STYLES) as Style[]).flatMap((style) => CONTRASTS.map(([, contrast]) => colors({ ...preset, style, contrast })))) },
    { looks: looks(await spec('design.compact')), surface: 'surface',
      themes: [...COMPACT_PRESETS.map((p) => p.accent), '#ffff00', '#000000', '#ffffff', '#ff0000']
        .flatMap((accent) => (Object.keys(NEUTRALS) as Neutral[]).map((neutral) => compactColors({ name: '', accent, neutral }))) },
    { looks: looks(await spec('design.carbon')), surface: 'background',
      themes: (Object.keys(ACCENTS) as Accent[]).flatMap((accent) => (Object.keys(PAIRINGS) as Pairing[]).map((pairing) => carbonColors({ name: '', accent, pairing }))) },
  ];
  const low: string[] = [];
  for (const { looks, surface, themes } of designs) for (const theme of themes) for (const { container, icon, on } of looks) {
    // The icon against its container or the surface. A toggle that is on shows it with its
    // container, so that stands out from the surface too.
    const pairs = [[icon, container ?? surface], ...(on && container ? [[container, surface]] : [])];
    for (const [a, b] of pairs) for (const mode of [0, 1]) {
      const ratio = Contrast.ratioOfTones(tone(theme[a!]![mode]!), tone(theme[b!]![mode]!));
      if (ratio < 3) low.push(`${a} on ${b}, ${theme[b!]![mode]}: ${ratio.toFixed(2)}`);
    }
  }
  expect([...new Set(low)]).toEqual([]);
});

/**
 * Text 4.5:1 and dot 3:1 on the container of the tag, in every design and theme, light and dark
 * (DSGN-tones-by-meaning).
 */
// Verifies: DSGN-tones-by-meaning
test('tag: text and dot of every tone have enough contrast in every theme, light and dark', async () => {
  const designs: [string, Record<string, [string, string]>[]][] = [
    ['design.json', PRESETS.flatMap((preset) => (Object.keys(STYLES) as Style[]).flatMap((style) => CONTRASTS.map(([, contrast]) => colors({ ...preset, style, contrast }))))],
    ['design.compact.json', [...COMPACT_PRESETS.map((p) => p.accent), COMPACT_BASELINE.accent, '#ffff00', '#000000', '#ffffff']
      .flatMap((accent) => (Object.keys(NEUTRALS) as Neutral[]).map((neutral) => compactColors({ name: '', accent, neutral })))],
    ['design.carbon.json', (Object.keys(ACCENTS) as Accent[]).flatMap((accent) => (Object.keys(PAIRINGS) as Pairing[]).map((pairing) => carbonColors({ name: '', accent, pairing })))],
  ];
  const low: string[] = [];
  for (const [file, themes] of designs) {
    const { variants } = await Bun.file(`components/others/tag/spec/${file}`).json() as { variants: Record<string, Record<string, string>> };
    for (const theme of themes) for (const [name, { container, text, dot }] of Object.entries(variants)) for (const mode of [0, 1]) {
      const on = tone(theme[container!]![mode]!);
      for (const [role, least] of [[text, 4.5], [dot, 3]] as const) if (role) {
        const ratio = Contrast.ratioOfTones(tone(theme[role]![mode]!), on);
        if (ratio <= least) low.push(`${file} ${name}: ${role} on ${container} ${theme[container!]![mode]}: ${ratio.toFixed(2)}`);
      }
    }
  }
  expect([...new Set(low)]).toEqual([]);
});

/**
 * Label and icon of a segment have the contrast of text, 4.5:1, selected and unselected, in every
 * design and theme, light and dark (CMP-segment-icons).
 */
// Verifies: CMP-segment-icons
test('segmented button: label and icon stand out from their segment in every design and theme, light and dark', async () => {
  type Spec = { variants: { selected: { container: string; label: string }; unselected: { label: string } }; colors?: { container?: string } };
  const spec = (name: string): Promise<Spec> => Bun.file(`components/values/segmented-button/spec/${name}.json`).json();
  const designs: [Spec, string, Record<string, [string, string]>[]][] = [
    [await spec('design'), 'surface', PRESETS.flatMap((preset) => (Object.keys(STYLES) as Style[]).flatMap((style) => CONTRASTS.map(([, contrast]) => colors({ ...preset, style, contrast }))))],
    [await spec('design.compact'), 'surface', [...COMPACT_PRESETS.map((p) => p.accent), '#ffff00', '#000000', '#ffffff', '#ff0000']
      .flatMap((accent) => (Object.keys(NEUTRALS) as Neutral[]).map((neutral) => compactColors({ name: '', accent, neutral })))],
    [await spec('design.carbon'), 'background', (Object.keys(ACCENTS) as Accent[]).flatMap((accent) => (Object.keys(PAIRINGS) as Pairing[]).map((pairing) => carbonColors({ name: '', accent, pairing })))],
  ];
  const low: string[] = [];
  for (const [{ variants: { selected, unselected }, colors: own }, surface, themes] of designs) for (const theme of themes) {
    for (const [a, b] of [[selected.label, selected.container], [unselected.label, own?.container ?? surface]]) for (const mode of [0, 1]) {
      const ratio = Contrast.ratioOfTones(tone(theme[a!]![mode]!), tone(theme[b!]![mode]!));
      if (ratio < 4.5) low.push(`${a} on ${b}, ${theme[b!]![mode]}: ${ratio.toFixed(2)}`);
    }
  }
  expect([...new Set(low)]).toEqual([]);
});

test('pickers: the text on a filled state (current unit, period, the hand of the clock, the selected day) has 4.5:1 in every design and theme, light and dark', async () => {
  const { THEME_SYSTEMS } = await import('../build/themes');
  const PAIRS = [['current', 'currentText'], ['periodCurrent', 'periodCurrentText'], ['hand', 'handText'], ['selected', 'selectedText']];
  const low: string[] = [];
  for (const design of ['material', 'compact', 'carbon']) {
    const system = THEME_SYSTEMS[design]!;
    const themes: [string, string][] = [['baseline', await Bun.file(`theme/${design}.css`).text()], ...system.presets.map((p) => [p.name, system.toCss(p)] as [string, string])];
    for (const picker of ['time-picker', 'calendar', 'date-range']) {
      const spec = await Bun.file(`components/shared/pickers/${picker}/spec/design${design === 'material' ? '' : `.${design}`}.json`).text();
      const role = (key: string) => new RegExp(`"${key}": "([a-z-]+)"`).exec(spec)?.[1];
      for (const [bg, fg] of PAIRS.map(([a, b]) => [role(a!), role(b!)]).filter(([a, b]) => a && b)) for (const [name, css] of themes) {
        const colors = readCss(css);
        for (const mode of [0, 1]) {
          const ratio = Contrast.ratioOfTones(tone(colors[bg!]!.colors[mode]!), tone(colors[fg!]!.colors[mode]!));
          if (ratio < 4.5) low.push(`${design} ${picker} ${name} ${mode ? 'dark' : 'light'}: ${fg} on ${bg} ${ratio.toFixed(2)}`);
        }
      }
    }
  }
  expect(low).toEqual([]);
});

// Verifies: DSGN-tones-by-meaning, CMP-buttons-and-toggles
test('buttons and menus: an action that destroys, a toggle that is on and a filled icon button keep their contrast in every design and theme, light and dark (DSGN-tones-by-meaning, CMP-buttons-and-toggles)', async () => {
  const { THEME_SYSTEMS } = await import('../build/themes');
  /** The page a button stands on: text 4.5:1, an outline or an icon 3:1 against it. */
  const PAGE: Record<string, string[]> = { material: ['surface'], compact: ['surface', 'container'], carbon: ['background', 'layer'] };
  type Look = { container?: string; label?: string; icon?: string; outline?: string };
  const low: string[] = [];
  for (const design of ['material', 'compact', 'carbon']) {
    const system = THEME_SYSTEMS[design]!, suffix = design === 'material' ? '' : `.${design}`;
    const themes: [string, string][] = [['baseline', await Bun.file(`theme/${design}.css`).text()], ...system.presets.map((p) => [p.name, system.toCss(p)] as [string, string])];
    const button = await Bun.file(`components/actions/button/spec/design${suffix}.json`).json();
    const icon = await Bun.file(`components/actions/icon-button/spec/design${suffix}.json`).json();
    const menu = (await Bun.file(`components/others/menu/spec/design${suffix}.json`).json()).variants.menu;
    /** [what, background, foreground, least]. */
    const pairs: [string, string, string, number][] = [];
    /**
     * Text or icon on its container, or on the page. An outline stands out from the page where the
     * button has no container. A state: a toggle that is on stands out from the page by its
     * outline, or else by its container (WCAG 1.4.11).
     */
    const add = (what: string, v: Look, state = false) => {
      const fg = v.label ?? v.icon!, least = v.label ? 4.5 : 3;
      if (v.container) pairs.push([what, v.container, fg, least]);
      else for (const page of PAGE[design]!) pairs.push([what, page, fg, least]);
      const edge = v.outline && (!v.container || state) ? v.outline : state ? v.container : undefined;
      if (edge) for (const page of PAGE[design]!) pairs.push([`${what}, its edge`, page, edge, 3]);
    };
    for (const [variant, v] of Object.entries<Look>(button.tones.error)) add(`button ${variant} error`, v);
    for (const [variant, v] of Object.entries<Look>(button.pressed)) add(`button ${variant} on`, v, true);
    for (const [variant, v] of Object.entries<Look>(icon.tones.error)) add(`icon button ${variant} error`, v);
    add('icon button filled', icon.variants.filled);
    pairs.push(['menu error', menu.container, menu.error, 4.5]);
    if (menu.active) pairs.push(['menu error, active', menu.active, menu.error, 4.5]);
    if (menu.errorActive) pairs.push(['menu error, active', menu.errorActive, menu.onErrorActive, 4.5]);
    for (const [name, css] of themes) {
      const colors = readCss(css);
      for (const [what, bg, fg, least] of pairs) for (const mode of [0, 1]) {
        if (what === 'menu error, active' && bg === menu.active && menu.errorActive) continue;
        const ratio = Contrast.ratioOfTones(tone(colors[bg]!.colors[mode]!), tone(colors[fg]!.colors[mode]!));
        if (ratio < least) low.push(`${design} ${name} ${mode ? 'dark' : 'light'}: ${what}, ${fg} on ${bg} ${ratio.toFixed(2)}`);
      }
    }
  }
  expect(low).toEqual([]);
});
