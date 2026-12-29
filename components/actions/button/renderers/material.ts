import { css, unsafeCSS } from 'lit';
import design from '../spec/design.json';
import { ButtonElement, type ButtonVariant } from '../element';

type Variant = { container?: string; label: string; outline?: string; shadow?: boolean };

const color = (role: string) => `var(--md-sys-color-${role})`;

const sizeCss = Object.entries(design.sizes).map(([name, s]) => `
  :host([size="${name}"]) {
    --h5-button-height: ${s.height}px; --h5-button-padding: ${s.padding}px;
    --h5-button-icon: ${s.icon}px; --h5-button-gap: ${s.gap}px;
    --h5-button-font-size: ${s.fontSize}px; --h5-button-line-height: ${s.lineHeight}px;
    --h5-button-font-weight: ${s.fontWeight};
  }`).join('');

/**
 * Colors of a look. One of a tone or a toggle replaces those of its variant completely: container,
 * outline and shadow only where it has them.
 */
const look = (host: string, v: Variant) => `
  :host(${host}) button {
    background: ${v.container ? color(v.container) : 'transparent'};
    color: ${color(v.label)};
    box-shadow: ${v.outline ? `inset 0 0 0 1px ${color(v.outline)}` : v.shadow ? '0 1px 3px color-mix(in srgb, var(--md-sys-color-shadow) 30%, transparent)' : 'none'};
  }`;
const variants: Record<ButtonVariant, Variant> = design.variants;
const variantCss = Object.entries(variants).map(([name, v]) => look(`[variant="${name}"]`, v)).join('')
  // An action that destroys (DSGN-tones-by-meaning). Disabled, it looks as the other disabled
  // buttons; a toggle takes no tone.
  + Object.entries<Variant>(design.tones.error).map(([name, v]) => look(`[variant="${name}"][tone="error"]:not([toggle]):not([disabled])`, v)).join('')
  // A toggle, off and on (CMP-buttons-and-toggles).
  + Object.entries<Variant>(design.unpressed).map(([name, v]) => look(`[variant="${name}"][toggle]:not([pressed]):not([disabled])`, v)).join('')
  + Object.entries<Variant>(design.pressed).map(([name, v]) => look(`[variant="${name}"][toggle][pressed]:not([disabled])`, v)).join('');

export class H5Button extends ButtonElement {
  constructor() { super('filled'); }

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
    :host([disabled]:is([variant="text"], [variant="outlined"])) button { background: transparent; }
    :host([disabled][variant="outlined"]) button { box-shadow: inset 0 0 0 1px ${unsafeCSS(color(design.variants.outlined.outline))}; }
    :host([disabled]) button::after { display: none; }
    /* Backgrounds and shadows are not shown there. The text variant has no container. */
    @media (forced-colors: active) {
      :host(:not([variant="text"])) button { border: 1px solid ButtonText; }
      :host([disabled]:not([variant="text"])) button { border-color: GrayText; }
      /* A toggle that is on: as the icon button that is on. */
      :host([toggle][pressed]:not([disabled]):not(:focus-within)) button { outline: 2px solid Highlight; outline-offset: -2px; }
    }
  `];
}

customElements.define('h5-button', H5Button);
