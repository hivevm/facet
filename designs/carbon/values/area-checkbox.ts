import { css, html } from 'lit';
import design from './area-checkbox.json';
import { AreaCheckboxElement } from '../../../components/values/area-checkbox/element';
import { px } from '../../../components/shared/css';
import { color, font } from '../css';

const d = design.sizes.default;
const { unselected, selected, error } = design.variants;
const c = design.colors;

export class H5AreaCheckbox extends AreaCheckboxElement {
  constructor() { super('outlined'); }

  protected box() {
    return html`<span part="container"><svg part="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5"></path></svg></span>`;
  }

  static styles = [css`
    :host { display: inline-block; vertical-align: top; font-family: ${font}; }
    [part="group"] { display: flex; flex-direction: column; align-items: stretch; }
    /* The checkboxes are in an area like the field of the other areas, the label above it. */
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
      position: relative; flex: none; box-sizing: border-box; width: ${px(d.container)}; height: ${px(d.container)}; border-radius: ${px(d.radius)};
      background: ${color(unselected.container)}; box-shadow: inset 0 0 0 ${px(d.outline)} ${color(unselected.outline)};
    }
    [part="icon"] { position: absolute; inset: 0; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: none; stroke: ${color(selected.icon)}; stroke-width: 2; visibility: hidden; }
    [aria-checked="true"] [part="container"] { background: ${color(selected.container)}; box-shadow: none; }
    [aria-checked="true"] [part="icon"] { visibility: visible; }
    .error [part="container"] { box-shadow: inset 0 0 0 ${px(d.outline)} ${color(error.outline)}; }
    .error [aria-checked="true"] [part="container"] { background: ${color(error.container)}; }
    .error [part="icon"] { stroke: ${color(error.icon)}; }
    [part="option"]:focus-visible [part="container"] { outline: 2px solid ${color(c.focus)}; outline-offset: 1px; }

    [part="support"] { padding-top: ${px(d.supportGap)}; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(error.outline)}; }
    [part="support"].empty { display: none; }
    [part="option"]:disabled { cursor: default; opacity: .45; }
    [part="option"]:disabled [part="container"] { filter: none; }
    :host([disabled]) :is([part="option"], [part="label"], [part="support"]) { color: ${color('text-disabled')}; opacity: 1; }
    :host([disabled]) [part="area"] { --line: transparent; }
    :host([disabled]) [part="container"] { box-shadow: inset 0 0 0 ${px(d.outline)} ${color('text-disabled')}; }
    :host([disabled]) [aria-checked="true"] [part="container"] { background: ${color('text-disabled')}; box-shadow: none; }
    @media (forced-colors: active) {
      [part="area"] { outline: 1px solid CanvasText; outline-offset: -1px; }
      [part="container"] { border: 1px solid; }
      [part="icon"] { inset: -1px; stroke: CanvasText !important; }
    }
  `];
}

customElements.define('h5-area-checkbox', H5AreaCheckbox);
