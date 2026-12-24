import { css, html, unsafeCSS } from 'lit';
import design from '../spec/design.json';
import { CheckboxBehavior } from '../behavior';
import { ToggleElement } from '../../shared/toggle-element';
import { toggleStyles } from '../../shared/toggle-styles';

const d = design.sizes.default;
const { unselected, selected, error } = design.variants;
const color = (role: string) => unsafeCSS(`var(--md-sys-color-${role})`);
const px = (n: number) => unsafeCSS(`${n}px`);

export class H5Checkbox extends ToggleElement {
  static properties = {
    indeterminate: { type: Boolean },
    required: { type: Boolean },
  };
  declare indeterminate: boolean;
  declare required: boolean;
  protected behavior = new CheckboxBehavior((reaction) => this.react(reaction));

  constructor() {
    super('checkbox');
    this.indeterminate = false;
    this.required = false;
    this.addEventListener('blur', () => { this.behavior.commit(); this.requestUpdate(); });
  }

  protected push() {
    this.behavior.configure({
      checked: this.checked, disabled: this.disabled, indeterminate: this.indeterminate, required: this.required,
    });
  }
  protected pull() {
    super.pull();
    this.indeterminate = this.behavior.state.indeterminate;
  }

  updated() {
    super.updated();
    if (this.indeterminate) this.internals.ariaChecked = 'mixed';
    this.internals.ariaRequired = String(this.required);
    this.internals.ariaInvalid = String(!!this.behavior.state.error);
    const problem = this.disabled ? '' : this.behavior.problem;
    this.internals.setValidity(problem ? { valueMissing: true } : {}, problem);
  }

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
