/**
 * The presets of each design in its packages and browser bundles (DSGN-themes-and-presets):
 * themes.css, chosen by data-h5-theme on the root.
 */
import { expect, test } from 'bun:test';
import { Hct, argbFromHex } from '@material/material-color-utilities';
import { readCss } from '../catalog/themes/common';
import { COMPACT_PRESETS, compactPalettes } from '../catalog/themes/compact';
import { THEME_SYSTEMS, presetId, presetsCss, presetsOf } from '../build/themes';
import { themeFile } from '../build/places';

const DESIGNS = ['material', 'compact', 'carbon'];
/** The blocks of themes.css: id and declarations. */
const blocks = (css: string) => [...css.matchAll(/^:root\[data-h5-theme="([a-z0-9-]+)"\] \{\n([\s\S]*?)^\}/gm)].map(([, id, body]) => ({ id: id!, body: body! }));

// Verifies: DSGN-themes-and-presets
test('the ids of the presets stay from release to release: a page may have stored them', () => {
  expect(Object.fromEntries(DESIGNS.map((d) => [d, presetsOf(d).map(({ id }) => id)]))).toEqual({
    material: ['teal', 'green', 'blue', 'orange'],
    compact: ['blue', 'slate', 'forest', 'violet', 'cobalt'],
    carbon: ['gray', 'purple', 'teal', 'magenta'],
  });
  expect(presetId(' Blue Gray ')).toBe('blue-gray');
});

test('themes.css has every preset of the catalog, with the colors that its theme page shows', () => {
  for (const design of DESIGNS) {
    const system = THEME_SYSTEMS[design]!, found = blocks(presetsCss(design));
    expect({ design, ids: found.map((b) => b.id) }).toEqual({ design, ids: presetsOf(design).map(({ id }) => id) });
    for (const [i, { body }] of found.entries()) expect({ design, i, colors: readCss(body) }).toEqual({ design, i, colors: readCss(system.toCss(system.presets[i]!)) });
  }
});

test('each preset sets every role of its design, and nothing outside its attribute: the baseline stays as it is', async () => {
  for (const design of DESIGNS) {
    const roles = Object.keys(readCss(await Bun.file(themeFile('.', design)).text())), css = presetsCss(design);
    for (const { id, body } of blocks(css)) expect({ design, id, roles: Object.keys(readCss(body)) }).toEqual({ design, id, roles });
    // Every rule is scoped: the selectors of the file are the attributes alone.
    expect([...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{/g)].map((m) => m[1]!.trim()))
      .toEqual(presetsOf(design).map(({ id }) => `:root[data-h5-theme="${id}"]`));
  }
});

test('compact: Cobalt has the accent of Blue and grays nearly without tint, within the nearest tone of the grays asked for (issue #33)', () => {
  const cobalt = COMPACT_PRESETS.find((p) => p.name === 'Cobalt')!;
  expect(cobalt.accent).toBe(COMPACT_PRESETS.find((p) => p.name === 'Blue')!.accent);
  expect(cobalt.accent).toBe('#2f7de1');
  const neutral = compactPalettes(cobalt).neutral, rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  // Page, sunken, panel, text, muted and line, light and dark: the gray of the preset at the same
  // tone differs by a few steps of 255 at most.
  for (const gray of ['#ffffff', '#262624', '#f4f4f2', '#1f1e1d', '#30302e', '#1f1f1e', '#ecebe6', '#73726c', '#a3a29b', '#e6e5e1', '#3a3a37']) {
    const ours = neutral(Hct.fromInt(argbFromHex(gray)).tone);
    expect({ gray, ours, off: Math.max(...rgb(gray).map((v, i) => Math.abs(v - rgb(ours)[i]!))) <= 4 }).toEqual({ gray, ours, off: true });
  }
});
