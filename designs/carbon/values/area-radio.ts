import { css, html } from 'lit';
import design from './area-radio.json';
import { AreaRadioElement } from '../../../components/values/area-radio/element';
import { px } from '../../../components/shared/css';
import { color, font } from '../css';

const d = design.sizes.default;
const { unselected, selected, error } = design.variants;
const c = design.colors;

export class H5AreaRadio extends AreaRadioElement {
  constructor() { super('outlined'); }

  protected circle() { return html`<span part="container"><span part="dot"></span></span>`; }

  static styles = [css`
    :host { display: inline-block; vertical-align: top; font-family: ${font}; }
    [part="group"] { display: flex; flex-direction: column; align-items: stretch; }
    /* The radio buttons are in an area like the field of the other areas, the label above it. */
    [part="area"] {
      --line: ${color(c.areaOutline)}; --width: ${px(d.areaOutline)};
      display: flex; flex-direction: column; align-items: start; padding: ${px(d.areaPaddingBlock)} ${px(d.areaPadding)}; border-radius: ${px(d.areaRadius)};
      background: ${color(c.container)}; box-shadow: inset 0 ${px(-d.areaOutline)} 0 var(--line);
    }
    /* Like the fields of Carbon: a line at the bottom, focus and error as an outline inside. */
    [part="area"]:hover { background: color-mix(in srgb, currentColor 6%, ${color(c.container)}); }
    [part="area"]:focus-within { outline: ${px(d.areaOutlineFocus)} solid ${color(c.focus)}; outline-offset: ${px(-d.areaOutlineFocus)}; }
    .error [part="area"] { outline: ${px(d.areaOutlineFocus)} solid ${color(error.outline)}; outline-offset: ${px(-d.areaOutlineFocus)}; }
    [part="label"] { margin-bottom: ${px(d.labelGap)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; font-weight: 400; letter-spacing: .32px; color: ${color(c.label)}; cursor: default; }
    [part="label"]:empty { display: none; }

    [part="option"] {
      display: flex; align-items: center; gap: ${px(d.gap)}; min-height: ${px(d.height)}; margin: 0; padding: ${px((d.height - d.lineHeight) / 2)} 0; border: 0;
      background: transparent; color: ${color(c.text)}; outline: none; cursor: pointer; text-align: left;
      font: inherit; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; -webkit-tap-highlight-color: transparent;
    }
    [part="container"] {
      flex: none; display: flex; align-items: center; justify-content: center; box-sizing: border-box; width: ${px(d.container)}; height: ${px(d.container)};
      border: ${px(d.outline)} solid ${color(unselected.outline)}; border-radius: 50%; background: ${color(unselected.container)};
    }
    /* Drawn as a border: backgrounds are not shown in forced colors mode. */
    [part="dot"] { box-sizing: border-box; width: ${px(d.dot)}; height: ${px(d.dot)}; border: ${px(d.dot / 2)} solid ${color(selected.dot)}; border-radius: 50%; visibility: hidden; }
    [aria-checked="true"] [part="dot"] { visibility: visible; }
    [aria-checked="true"] [part="container"] { background: ${color(selected.container)}; border-color: ${color(selected.outline)}; }
    .error [part="container"] { border-color: ${color(error.outline)}; }
    .error [aria-checked="true"] [part="container"] { background: ${color(error.container)}; }
    .error [part="dot"] { border-color: ${color(error.dot)}; }
    [part="option"]:focus-visible [part="container"] { outline: 2px solid ${color(c.focus)}; outline-offset: 1px; }

    [part="support"] { padding-top: ${px(d.supportGap)}; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(error.outline)}; }
    [part="support"].empty { display: none; }
    [part="option"]:disabled { cursor: default; opacity: .45; }
    [part="option"]:disabled [part="container"] { filter: none; }
    :host([disabled]) :is([part="option"], [part="label"], [part="support"]) { color: ${color('text-disabled')}; opacity: 1; }
    :host([disabled]) [part="area"] { --line: transparent; }
    :host([disabled]) [part="container"] { border-color: ${color('text-disabled')}; }
    :host([disabled]) [part="dot"] { border-color: ${color('text-disabled')}; }
    @media (forced-colors: active) { [part="dot"] { border-color: CanvasText !important; } }
    @media (forced-colors: active) { [part="area"] { outline: 1px solid CanvasText; outline-offset: -1px; } }
  `];
}

customElements.define('h5-area-radio', H5AreaRadio);
