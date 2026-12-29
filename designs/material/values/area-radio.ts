import { css, html } from 'lit';
import design from './area-radio.json';
import { AreaRadioElement } from '../../../components/values/area-radio/element';
import { px } from '../../../components/shared/css';
import { color } from '../css';

const d = design.sizes.default;
const { unselected, selected, error } = design.variants;
const c = design.colors;

export class H5AreaRadio extends AreaRadioElement {
  constructor() { super('filled'); }

  protected circle() { return html`<span part="container"><span part="state"></span><span part="dot"></span></span>`; }

  static styles = [css`
    :host { display: inline-block; vertical-align: top; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    /*
     * The group is the area, as the field of a text field: the label at its top, the radio buttons
     * below it.
     */
    [part="group"] {
      --line: ${color(c.areaOutline)}; --width: ${px(d.areaOutline)}; --layer: 0%;
      display: flex; flex-direction: column; align-items: stretch; padding: ${px(d.areaPaddingBlock)} ${px(d.areaPadding)}; border-radius: ${px(d.areaRadius)};
    }
    [part="group"]:hover { --line: ${color(c.hover)}; --layer: 8%; }
    [part="group"]:focus-within { --line: ${color(c.focus)}; --width: ${px(d.areaOutlineFocus)}; }
    [part="group"].error { --line: ${color(error.outline)}; }
    :host([variant="filled"]) [part="group"] { background: color-mix(in srgb, ${color(c.hover)} var(--layer), ${color(c.container)}); }
    :host([variant="outlined"]) [part="group"] { box-shadow: inset 0 0 0 var(--width) var(--line); }
    [part="area"] { display: flex; flex-direction: column; align-items: start; }
    [part="label"] { font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; color: ${color(c.label)}; cursor: default; }
    [part="group"]:not(.error):focus-within [part="label"] { color: ${color(c.focus)}; }
    .error [part="label"] { color: ${color(error.outline)}; }
    [part="label"]:empty { display: none; }

    [part="option"] {
      --ring: ${color(unselected.outline)}; --layer: ${color(c.text)};
      display: flex; align-items: center; gap: ${px(d.gap)}; min-height: ${px(d.height)}; margin: 0; padding: ${px((d.height - d.lineHeight) / 2)} 0; border: 0;
      background: transparent; color: ${color(c.text)}; outline: none; cursor: pointer; text-align: left;
      font: inherit; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; -webkit-tap-highlight-color: transparent;
    }
    [part="option"][aria-checked="true"] { --ring: ${color(selected.outline)}; --layer: ${color(selected.outline)}; }
    .error [part="option"] { --ring: ${color(error.outline)}; --layer: ${color(error.outline)}; }
    [part="container"] {
      position: relative; flex: none; display: flex; align-items: center; justify-content: center; box-sizing: border-box;
      width: ${px(d.container)}; height: ${px(d.container)}; border: ${px(d.outline)} solid var(--ring); border-radius: 50%;
    }
    /* Drawn as a border: backgrounds are not shown in forced colors mode. */
    [part="dot"] { box-sizing: border-box; width: ${px(d.dot)}; height: ${px(d.dot)}; border: ${px(d.dot / 2)} solid var(--ring); border-radius: 50%; visibility: hidden; }
    [aria-checked="true"] [part="dot"] { visibility: visible; }
    [part="state"] {
      position: absolute; top: 50%; left: 50%; width: ${px(d.stateLayer)}; height: ${px(d.stateLayer)}; transform: translate(-50%, -50%);
      border-radius: 50%; background: var(--layer); opacity: 0; pointer-events: none;
    }
    [part="option"]:hover [part="state"] { opacity: .08; }
    [part="option"]:focus-visible [part="state"], [part="option"]:active [part="state"] { opacity: .1; }
    [part="option"]:focus-visible [part="container"] { outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }

    [part="support"] { padding: ${px(d.supportGap)} ${px(d.areaPadding)} 0; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(error.outline)}; }
    [part="support"].empty { display: none; }
    [part="option"]:disabled { cursor: default; opacity: .38; }
    [part="option"]:disabled [part="state"] { opacity: 0; }
    :host([disabled]) { opacity: .38; }
    :host([disabled]) [part="option"] { opacity: 1; }
    @media (forced-colors: active) { [aria-checked="true"]:not(:disabled) { --ring: Highlight !important; } }
    @media (forced-colors: active) {
      [part="group"] { outline: 1px solid CanvasText; outline-offset: -1px; }
      [part="group"]:focus-within { outline: 2px solid Highlight; outline-offset: -2px; }
    }
  `];
}

customElements.define('h5-area-radio', H5AreaRadio);
