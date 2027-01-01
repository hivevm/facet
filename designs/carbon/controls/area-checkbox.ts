import { css, svg } from 'lit';
import design from './area-checkbox.json';
import type { Entry } from '../../../components/shared/design';
import { areaCheckboxForced, areaCheckboxFrame } from '../../../components/controls/area-checkbox/frame';
import { px } from '../../../components/shared/css';
import { color, font } from '../css';

const d = design.sizes.default;
const { unselected, selected, error } = design.variants;
const c = design.colors;

export const areaCheckbox: Entry<'area-checkbox'> = {
  styles: [areaCheckboxFrame(d), css`
    :host { font-family: ${font}; }
    /* The checkboxes are in an area like the field of the other areas, the label above it. */
    [part="area"] {
      --line: ${color(c.areaOutline)}; --width: ${px(d.areaOutline)};
      padding: ${px(d.areaPaddingBlock)} ${px(d.areaPadding)}; border-radius: ${px(d.areaRadius)};
      background: ${color(c.container)}; box-shadow: inset 0 ${px(-d.areaOutline)} 0 var(--line);
    }
    /* Like the fields of Carbon: a line at the bottom, focus and error as an outline inside. */
    [part="area"]:hover { background: color-mix(in srgb, currentColor 6%, ${color(c.container)}); }
    [part="area"]:focus-within { outline: ${px(d.areaOutlineFocus)} solid ${color(c.focus)}; outline-offset: ${px(-d.areaOutlineFocus)}; }
    .error [part="area"] { outline: ${px(d.areaOutlineFocus)} solid ${color(error.outline)}; outline-offset: ${px(-d.areaOutlineFocus)}; }
    [part="label"] { margin-bottom: ${px(d.labelGap)}; font-weight: 400; letter-spacing: .32px; color: ${color(c.label)}; }

    [part="option"] { color: ${color(c.text)}; }
    [part="state"] { display: none; }
    [part="container"] {
      background: ${color(unselected.container)}; box-shadow: inset 0 0 0 ${px(d.outline)} ${color(unselected.outline)};
    }
    [part="icon"] { inset: 0; fill: none; color: ${color(selected.icon)}; stroke: currentColor; stroke-width: 2; }
    [aria-checked="true"] [part="container"] { background: ${color(selected.container)}; box-shadow: none; }
    .error [part="container"] { box-shadow: inset 0 0 0 ${px(d.outline)} ${color(error.outline)}; }
    .error [aria-checked="true"] [part="container"] { background: ${color(error.container)}; }
    .error [part="icon"] { color: ${color(error.icon)}; }
    [part="option"]:focus-visible [part="container"] { outline: 2px solid ${color(c.focus)}; outline-offset: 1px; }

    [part="support"] { padding-top: ${px(d.supportGap)}; color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(error.outline)}; }
    [part="option"]:disabled { opacity: .45; }
    [part="option"]:disabled [part="container"] { filter: none; }
    :host([disabled]) :is([part="option"], [part="label"], [part="support"]) { color: ${color('text-disabled')}; opacity: 1; }
    :host([disabled]) [part="area"] { --line: transparent; }
    :host([disabled]) [part="container"] { box-shadow: inset 0 0 0 ${px(d.outline)} ${color('text-disabled')}; }
    :host([disabled]) [aria-checked="true"] [part="container"] { background: ${color('text-disabled')}; box-shadow: none; }
    ${areaCheckboxForced('[part="area"]')}
  `],
  // In the box of the design, 16 × 16, within the 24 × 24 of the binding.
  icons: { check: svg`<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-6.5"></path></svg>` },
};

