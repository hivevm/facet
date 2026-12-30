import { css } from 'lit';
import design from './area-radio.json';
import type { DesignEntry } from '../../../components/shared/design';
import { areaRadioFrame } from '../../../components/values/area-radio/frame';
import { px } from '../../../components/shared/css';
import { color, focusRing, font } from '../css';

const d = design.sizes.default;
const { unselected, selected, error } = design.variants;
const c = design.colors;

export const areaRadio: DesignEntry = {
  styles: [areaRadioFrame(d), css`
    :host { font-family: ${font}; }
    /* The radio buttons are in an area like the field of the other areas, the label above it. */
    [part="area"] {
      --line: ${color(c.areaOutline)}; --width: ${px(d.areaOutline)};
      padding: ${px(d.areaPaddingBlock)} ${px(d.areaPadding)}; border-radius: ${px(d.areaRadius)};
      background: ${color(c.container)}; box-shadow: inset 0 0 0 var(--width) var(--line);
    }
    [part="area"]:hover { --line: ${color(c.hover)}; }
    [part="area"]:focus-within { --line: ${color(c.focus)}; --width: ${px(d.areaOutlineFocus)}; }
    .error [part="area"] { --line: ${color(error.outline)}; }
    [part="label"] { margin-bottom: ${px(d.labelGap)}; font-weight: 500; color: ${color(c.label)}; }

    [part="option"] { color: ${color(c.text)}; }
    [part="state"] { display: none; }
    [part="container"] { border: ${px(d.outline)} solid ${color(unselected.outline)}; background: ${color(unselected.container)}; }
    /* Drawn as a border: backgrounds are not shown in forced colors mode. */
    [part="dot"] { border: ${px(d.dot / 2)} solid ${color(selected.dot)}; }
    [aria-checked="true"] [part="container"] { background: ${color(selected.container)}; border-color: ${color(selected.container)}; }
    .error [part="container"] { border-color: ${color(error.outline)}; }
    .error [aria-checked="true"] [part="container"] { background: ${color(error.container)}; }
    .error [part="dot"] { border-color: ${color(error.dot)}; }
    [part="option"]:hover [part="container"] { filter: brightness(.94); }
    [part="option"]:active [part="container"] { filter: brightness(.88); }
    [part="option"]:focus-visible [part="container"] { ${focusRing} }

    [part="support"] { padding-top: ${px(d.supportGap)}; color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(error.outline)}; }
    [part="option"]:disabled { opacity: .45; }
    [part="option"]:disabled [part="container"] { filter: none; }
    :host([disabled]) { opacity: .45; }
    :host([disabled]) [part="option"] { opacity: 1; }
    @media (forced-colors: active) { [part="dot"] { border-color: CanvasText !important; } }
    @media (forced-colors: active) { [part="area"] { outline: 1px solid CanvasText; outline-offset: -1px; } }
  `],
};

