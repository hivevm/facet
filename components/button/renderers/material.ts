import { LitElement, css, html, unsafeCSS } from 'lit';
import design from '../spec/design.json';
import { ButtonBehavior, type ButtonType } from '../behavior';

type Variant = { container?: string; label: string; outline?: string; shadow?: boolean };

const color = (role: string) => `var(--md-sys-color-${role})`;

const sizeCss = Object.entries(design.sizes).map(([name, s]) => `
  :host([size="${name}"]) {
    --h5-button-height: ${s.height}px; --h5-button-padding: ${s.padding}px;
    --h5-button-icon: ${s.icon}px; --h5-button-gap: ${s.gap}px;
    --h5-button-font-size: ${s.fontSize}px; --h5-button-line-height: ${s.lineHeight}px;
    --h5-button-font-weight: ${s.fontWeight};
  }`).join('');

const variantCss = Object.entries(design.variants as Record<string, Variant>).map(([name, v]) => `
  :host([variant="${name}"]) button {
    background: ${v.container ? color(v.container) : 'transparent'};
    color: ${color(v.label)};
    ${v.outline ? `box-shadow: inset 0 0 0 1px ${color(v.outline)};` : ''}
    ${v.shadow ? 'box-shadow: 0 1px 3px color-mix(in srgb, var(--md-sys-color-shadow) 30%, transparent);' : ''}
  }`).join('');

export class H5Button extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    size: { reflect: true },
    variant: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    type: {},
    hasIcon: { state: true },
  };
  declare size: keyof typeof design.sizes;
  declare variant: keyof typeof design.variants;
  declare disabled: boolean;
  declare type: ButtonType;
  declare hasIcon: boolean;
  private internals = this.attachInternals();

  private behavior = new ButtonBehavior((reaction) => {
    if (reaction === 'submit') this.internals.form?.requestSubmit();
    else this.internals.form?.reset();
  });

  constructor() {
    super();
    this.size = 's';
    this.variant = 'filled';
    this.disabled = false;
    this.type = 'button';
    this.hasIcon = false;
    this.addEventListener('click', (e) => {
      this.behavior.configure({ disabled: this.disabled, type: this.type });
      if (!this.behavior.activate()) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  }

  render() {
    return html`
      <button part="button" type="button" ?disabled=${this.disabled}>
        <span part="icon" ?hidden=${!this.hasIcon}><slot name="icon" @slotchange=${this.onIcon}></slot></span>
        <span part="label"><slot></slot></span>
      </button>`;
  }

  private onIcon(e: Event) {
    this.hasIcon = (e.target as HTMLSlotElement).assignedElements().length > 0;
  }

  static styles = [css`
    :host { display: inline-block; vertical-align: middle; }
    button {
      position: relative; display: inline-flex; align-items: center; justify-content: center;
      box-sizing: border-box; height: var(--h5-button-height);
      padding: 0 var(--h5-button-padding); gap: var(--h5-button-gap);
      border: 0; border-radius: calc(var(--h5-button-height) / 2);
      font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif);
      font-size: var(--h5-button-font-size); line-height: var(--h5-button-line-height);
      font-weight: var(--h5-button-font-weight); white-space: nowrap; cursor: pointer;
    }
    /* Touch target at least as high as in the specification */
    button::before {
      content: ""; position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%);
      height: max(100%, ${unsafeCSS(design.minTouchTarget)}px);
    }
    /* State layer */
    button::after {
      content: ""; position: absolute; inset: 0; border-radius: inherit;
      background: currentColor; opacity: 0; pointer-events: none;
    }
    button:hover::after { opacity: .08; }
    button:focus-visible::after, button:active::after { opacity: .1; }
    button:focus-visible { outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }
    [part="icon"] { display: inline-flex; width: var(--h5-button-icon); height: var(--h5-button-icon); }
    [part="icon"][hidden] { display: none; }
    ::slotted([slot="icon"]) { width: 100%; height: 100%; fill: currentColor; }
  `, unsafeCSS(sizeCss + variantCss), css`
    :host([disabled]) button {
      cursor: default; box-shadow: none;
      background: color-mix(in srgb, var(--md-sys-color-on-surface) 10%, transparent);
      color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
    }
    :host([disabled]) button::after { display: none; }
  `];
}

customElements.define('h5-button', H5Button);
