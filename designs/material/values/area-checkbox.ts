import { css, html } from 'lit';
import design from './area-checkbox.json';
import { AreaCheckboxElement } from '../../../components/values/area-checkbox/element';
import { px } from '../../../components/shared/css';
import { color } from '../css';

const d = design.sizes.default;
const { unselected, selected, error } = design.variants;
const c = design.colors;

export class H5AreaCheckbox extends AreaCheckboxElement {
  constructor() { super('filled'); }

  protected box() {
    return html`<span part="container"><span part="state"></span>
      <svg part="icon" viewBox="0 0 18 18" aria-hidden="true"><path d="M7 14 2 9l1.4-1.4L7 11.2l7.6-7.6L16 5z"></path></svg></span>`;
  }

  static styles = [css`
    :host { display: inline-block; vertical-align: top; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    /*
     * The group is the area, as the field of a text field: the label at its top, the checkboxes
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
      --layer: ${color(c.text)};
      display: flex; align-items: center; gap: ${px(d.gap)}; min-height: ${px(d.height)}; margin: 0; padding: ${px((d.height - d.lineHeight) / 2)} 0; border: 0;
      background: transparent; color: ${color(c.text)}; outline: none; cursor: pointer; text-align: left;
      font: inherit; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; -webkit-tap-highlight-color: transparent;
    }
    [part="option"][aria-checked="true"] { --layer: ${color(selected.container)}; }
    .error [part="option"] { --layer: ${color(error.outline)}; }
    [part="container"] {
      position: relative; flex: none; box-sizing: border-box; width: ${px(d.container)}; height: ${px(d.container)};
      border: ${px(d.outline)} solid ${color(unselected.outline)}; border-radius: ${px(d.radius)};
    }
    [part="icon"] { position: absolute; inset: ${px(-d.outline)}; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: ${color(selected.icon)}; visibility: hidden; }
    [aria-checked="true"] [part="container"] { border-color: ${color(selected.container)}; background: ${color(selected.container)}; }
    [aria-checked="true"] [part="icon"] { visibility: visible; }
    .error [part="container"] { border-color: ${color(error.outline)}; }
    .error [aria-checked="true"] [part="container"] { background: ${color(error.container)}; }
    .error [part="icon"] { fill: ${color(error.icon)}; }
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
    @media (forced-colors: active) {
      [part="group"] { outline: 1px solid CanvasText; outline-offset: -1px; }
      [part="group"]:focus-within { outline: 2px solid Highlight; outline-offset: -2px; }
      [part="container"] { border-color: CanvasText !important; }
      [part="icon"] { fill: CanvasText !important; }
    }
  `];
}

customElements.define('h5-area-checkbox', H5AreaCheckbox);
