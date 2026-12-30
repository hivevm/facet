import { css } from 'lit';
import design from './area-radio.json';
import type { DesignEntry } from '../../../components/shared/design';
import { areaRadioFrame } from '../../../components/values/area-radio/frame';
import { px } from '../../../components/shared/css';
import { color } from '../css';

const d = design.sizes.default;
const { unselected, selected, error } = design.variants;
const c = design.colors;

export const areaRadio: DesignEntry = {
  // Filled unless the page says else (DSGN-designs-share-one-interface §3).
  defaults: { variant: 'filled' },
  styles: [areaRadioFrame(d), css`
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    /*
     * The group is the area, as the field of a text field: the label at its top, the radio buttons
     * below it.
     */
    [part="group"] {
      --line: ${color(c.areaOutline)}; --width: ${px(d.areaOutline)}; --layer: 0%;
      padding: ${px(d.areaPaddingBlock)} ${px(d.areaPadding)}; border-radius: ${px(d.areaRadius)};
    }
    [part="group"]:hover { --line: ${color(c.hover)}; --layer: 8%; }
    [part="group"]:focus-within { --line: ${color(c.focus)}; --width: ${px(d.areaOutlineFocus)}; }
    [part="group"].error { --line: ${color(error.outline)}; }
    :host([variant="filled"]) [part="group"] { background: color-mix(in srgb, ${color(c.hover)} var(--layer), ${color(c.container)}); }
    :host([variant="outlined"]) [part="group"] { box-shadow: inset 0 0 0 var(--width) var(--line); }
    [part="label"] { color: ${color(c.label)}; }
    [part="group"]:not(.error):focus-within [part="label"] { color: ${color(c.focus)}; }
    .error [part="label"] { color: ${color(error.outline)}; }

    [part="option"] { --ring: ${color(unselected.outline)}; --layer: ${color(c.text)}; color: ${color(c.text)}; }
    [part="option"][aria-checked="true"] { --ring: ${color(selected.outline)}; --layer: ${color(selected.outline)}; }
    .error [part="option"] { --ring: ${color(error.outline)}; --layer: ${color(error.outline)}; }
    [part="container"] { position: relative; border: ${px(d.outline)} solid var(--ring); }
    /* Drawn as a border: backgrounds are not shown in forced colors mode. */
    [part="dot"] { border: ${px(d.dot / 2)} solid var(--ring); }
    [part="state"] {
      position: absolute; top: 50%; left: 50%; width: ${px(d.stateLayer)}; height: ${px(d.stateLayer)}; transform: translate(-50%, -50%);
      border-radius: 50%; background: var(--layer); opacity: 0; pointer-events: none;
    }
    [part="option"]:hover [part="state"] { opacity: .08; }
    [part="option"]:focus-visible [part="state"], [part="option"]:active [part="state"] { opacity: .1; }
    [part="option"]:focus-visible [part="container"] { outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }

    [part="support"] { padding: ${px(d.supportGap)} ${px(d.areaPadding)} 0; color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(error.outline)}; }
    [part="option"]:disabled { opacity: .38; }
    [part="option"]:disabled [part="state"] { opacity: 0; }
    :host([disabled]) { opacity: .38; }
    :host([disabled]) [part="option"] { opacity: 1; }
    @media (forced-colors: active) { [aria-checked="true"]:not(:disabled) { --ring: Highlight !important; } }
    @media (forced-colors: active) {
      [part="group"] { outline: 1px solid CanvasText; outline-offset: -1px; }
      [part="group"]:focus-within { outline: 2px solid Highlight; outline-offset: -2px; }
    }
  `],
};

