import { LitElement, css, html, unsafeCSS } from 'lit';
import design from '../spec/design.json';
import { IconButtonBehavior, type ButtonType } from '../behavior';
import { color, px } from '../../shared/field';

const d = design.sizes.default;
const variantCss = Object.entries<{ container?: string; icon: string; outline?: string }>(design.variants).map(([name, v]) => `
  :host([variant="${name}"]) [part="container"] {
    color: ${color(v.icon)};
    ${v.container ? `background: ${color(v.container)};` : ''}
    ${v.outline ? `box-shadow: inset 0 0 0 ${d.outline}px ${color(v.outline)};` : ''}
  }`).join('');

/** The element itself is the button, so that aria attributes on it can refer to the page. */
export class H5IconButton extends LitElement {
  static formAssociated = true;
  static properties = {
    variant: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    type: {},
  };
  declare variant: keyof typeof design.variants;
  declare disabled: boolean;
  declare type: ButtonType;

  private internals = this.attachInternals();
  private behavior = new IconButtonBehavior((reaction) => {
    if (reaction === 'submit') this.internals.form?.requestSubmit();
    else this.internals.form?.reset();
  });

  constructor() {
    super();
    this.variant = 'standard';
    this.disabled = false;
    this.type = 'button';
    this.internals.role = 'button';
    this.addEventListener('click', (e) => {
      this.behavior.configure({ disabled: this.disabled, type: this.type });
      if (!this.behavior.activate()) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    this.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (!e.repeat) this.click();
    });
  }

  updated() {
    this.tabIndex = this.disabled ? -1 : 0;
    this.internals.ariaDisabled = String(this.disabled);
  }

  render() {
    return html`<span part="target"></span><span part="container"><span part="icon"><slot></slot></span></span>`;
  }

  static styles = [css`
    :host { position: relative; display: inline-flex; flex: none; vertical-align: middle; cursor: pointer; outline: none;
      -webkit-tap-highlight-color: transparent; }
    [part="target"] { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
      width: ${px(design.minTouchTarget)}; height: ${px(design.minTouchTarget)}; }
    [part="container"] { position: relative; display: flex; box-sizing: border-box; width: ${px(d.height)}; height: ${px(d.height)};
      padding: ${px(d.padding)}; border-radius: 50%; }
    [part="container"]::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: currentColor; opacity: 0; }
    :host(:hover) [part="container"]::after { opacity: .08; }
    :host(:focus-visible) [part="container"]::after, :host(:active) [part="container"]::after { opacity: .1; }
    :host(:focus-visible) [part="container"] { outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }
    [part="icon"] { display: flex; width: ${px(d.icon)}; height: ${px(d.icon)}; }
    ::slotted(*) { width: 100%; height: 100%; fill: currentColor; }
    :host([disabled]) { cursor: default; opacity: .38; }
    :host([disabled]) [part="container"]::after { display: none; }
  `, unsafeCSS(variantCss)];
}

customElements.define('h5-icon-button', H5IconButton);
