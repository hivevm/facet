import { css, html } from 'lit';
import design from '../spec/design.json';
import { CheckboxElement } from '../element';
import { px } from '../../../shared/css';
import { color } from '../../../shared/material/css';
import { toggleStyles } from '../../../shared/material/toggle';

const d = design.sizes.default;
const { unselected, selected, error } = design.variants;

export class H5Checkbox extends CheckboxElement {
  render() {
    const on = this.checked || this.indeterminate;
    return html`
      <div class="root ${on ? 'on' : ''} ${this.behavior.state.error ? 'error' : ''}">
        <span part="target"></span>
        <span part="state"></span>
        <span part="container">
          <svg part="icon" viewBox="0 0 18 18" aria-hidden="true">
            <path d=${this.indeterminate ? 'M4 8h10v2H4z' : 'M7 14 2 9l1.4-1.4L7 11.2l7.6-7.6L16 5z'}></path>
          </svg>
        </span>
      </div>`;
  }

  static styles = [toggleStyles(d.stateLayer, design.minTouchTarget), css`
    .root { position: relative; display: flex; padding: ${px(d.padding)}; }
    [part="container"] {
      box-sizing: border-box; width: ${px(d.height)}; height: ${px(d.height)}; border-radius: ${px(d.radius)};
      border: ${px(d.outline)} solid ${color(unselected.outline)}; pointer-events: none;
    }
    [part="icon"] { display: block; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: ${color(selected.icon)}; visibility: hidden; }
    .on [part="container"] { border: 0; background: ${color(selected.container)}; }
    .on [part="icon"] { visibility: visible; }
    :host(:focus-visible) [part="container"] { outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }

    .error [part="container"] { border-color: ${color(error.outline)}; }
    .error [part="state"] { background: ${color(error.container)}; }
    .error.on [part="container"] { background: ${color(error.container)}; }
    .error.on [part="icon"] { fill: ${color(error.icon)}; }

    :host([disabled]) [part="container"] { border-color: var(--md-sys-color-on-surface); opacity: .38; }
    :host([disabled]) .on [part="container"] { background: var(--md-sys-color-on-surface); }
    :host([disabled]) [part="icon"] { fill: var(--md-sys-color-surface); }
  `];
}

customElements.define('h5-checkbox', H5Checkbox);
