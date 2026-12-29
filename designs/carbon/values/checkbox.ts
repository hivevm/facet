import { css, html } from 'lit';
import design from './checkbox.json';
import { CheckboxElement } from '../../../components/values/checkbox/element';
import { px } from '../../../components/shared/css';
import { color } from '../css';

const d = design.sizes.default;
const { unselected, selected, error } = design.variants;

export class H5Checkbox extends CheckboxElement {
  render() {
    const on = this.checked || this.indeterminate;
    return html`<span part="container" class="${on ? 'on' : ''} ${this.behavior.state.error ? 'error' : ''}">
      <span part="target"></span>
      <svg part="icon" viewBox="0 0 16 16" aria-hidden="true"><path d=${this.indeterminate ? 'M4 8h8' : 'M3.5 8.5l3 3 6-6.5'}></path></svg>
    </span>`;
  }

  static styles = [css`
    :host { display: inline-flex; flex: none; vertical-align: middle; cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent; }
    [part="container"] { position: relative; box-sizing: border-box; width: ${px(d.height)}; height: ${px(d.height)}; border-radius: ${px(d.radius)};
      background: ${color(unselected.container)}; box-shadow: inset 0 0 0 ${px(d.outline)} ${color(unselected.outline)}; }
    [part="target"] { position: absolute; top: 50%; left: 50%; width: ${px(design.minTouchTarget)}; height: ${px(design.minTouchTarget)}; transform: translate(-50%, -50%); }
    [part="icon"] { position: absolute; inset: 0; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: none; stroke: ${color(selected.icon)}; stroke-width: 2;
      visibility: hidden; pointer-events: none; }
    .on[part="container"] { background: ${color(selected.container)}; box-shadow: none; }
    .on [part="icon"] { visibility: visible; }
    .error[part="container"] { box-shadow: inset 0 0 0 ${px(d.outline)} ${color(error.outline)}; outline: 2px solid ${color(error.outline)}; outline-offset: 1px; }
    .error.on[part="container"] { background: ${color(error.container)}; }
    .error [part="icon"] { stroke: ${color(error.icon)}; }
    :host(:focus-visible) [part="container"] { outline: 2px solid ${color('focus')}; outline-offset: 1px; }
    :host([disabled]) { cursor: default; }
    :host([disabled]) [part="container"] { box-shadow: inset 0 0 0 ${px(d.outline)} ${color('text-disabled')}; outline: none; }
    :host([disabled]) .on[part="container"] { background: ${color('text-disabled')}; }
    @media (forced-colors: active) {
      [part="container"] { border: 1px solid; }
      [part="icon"] { inset: -1px; stroke: CanvasText; }
      /* Disabled: the system color for it, as the colors of the design are replaced there. */
      :host([disabled]) { color: GrayText; }
      :host([disabled]) [part="container"] { border-color: GrayText; }
      :host([disabled]) [part="icon"] { stroke: GrayText; }
    }
  `];
}

customElements.define('h5-checkbox', H5Checkbox);
