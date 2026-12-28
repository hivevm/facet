import { css, html, unsafeCSS } from 'lit';
import design from '../spec/design.json';
import { IconButtonElement } from '../element';
import { px } from '../../../shared/css';
import { color } from '../../../shared/material/css';

const sizeCss = Object.entries(design.sizes).map(([name, s]) => `
  :host([size="${name}"]) {
    --h5-icon-button-size: ${s.height}px; --h5-icon-button-padding: ${s.padding}px;
    --h5-icon-button-icon: ${s.icon}px; --h5-icon-button-outline: ${s.outline}px;
  }`).join('');

type Look = { container?: string; icon: string; outline?: string };
/**
 * Colors of a variant. A look of a toggle replaces those of its variant completely: container and
 * outline only where it has them.
 */
const look = (host: string, v: Look, replace = false) => `
  :host(${host}) [part="container"] {
    color: ${color(v.icon)};
    ${v.container ? `background: ${color(v.container)};` : replace ? 'background: none;' : ''}
    ${v.outline ? `box-shadow: inset 0 0 0 var(--h5-icon-button-outline) ${color(v.outline)};` : replace ? 'box-shadow: none;' : ''}
  }`;
const variantCss = Object.entries<Look>(design.variants).map(([name, v]) => look(`[variant="${name}"]`, v)).join('')
  // An action that destroys (DSGN-tones-by-meaning). A toggle takes no tone; disabled, it looks as
  // the others.
  + Object.entries<Look>(design.tones.error).map(([name, v]) => look(`[variant="${name}"][tone="error"]:not([toggle]):not([disabled])`, v, true)).join('')
  // A toggle, off and on (CMP-buttons-and-toggles). Disabled, it looks as the other disabled icon
  // buttons.
  + Object.entries<Look>(design.unpressed).map(([name, v]) => look(`[variant="${name}"][toggle]:not([pressed]):not([disabled])`, v, true)).join('')
  + Object.entries<Look>(design.pressed).map(([name, v]) => look(`[variant="${name}"][toggle][pressed]:not([disabled])`, v, true)).join('');

export class H5IconButton extends IconButtonElement {
  constructor() { super('standard'); }

  render() {
    return html`<span part="target"></span><span part="container"><span part="icon">${this.icon()}</span></span>`;
  }

  static styles = [css`
    :host { position: relative; display: inline-flex; flex: none; vertical-align: middle; cursor: pointer; outline: none;
      -webkit-tap-highlight-color: transparent; }
    [part="target"] { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
      width: max(100%, ${px(design.minTouchTarget)}); height: max(100%, ${px(design.minTouchTarget)}); }
    [part="container"] { position: relative; display: flex; box-sizing: border-box; width: var(--h5-icon-button-size); height: var(--h5-icon-button-size);
      padding: var(--h5-icon-button-padding); border-radius: 50%; }
    [part="container"]::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: currentColor; opacity: 0; }
    :host(:hover) [part="container"]::after { opacity: .08; }
    :host(:focus-visible) [part="container"]::after, :host(:active) [part="container"]::after { opacity: .1; }
    :host(:focus-visible) [part="container"] { outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }
    [part="icon"] { display: flex; width: var(--h5-icon-button-icon); height: var(--h5-icon-button-icon); }
    ::slotted(*) { width: 100%; height: 100%; fill: currentColor; }
  `, unsafeCSS(sizeCss + variantCss), css`
    /*
     * As the button: container in on-surface at 10 %, icon at 38 %. standard and outlined have no
     * container, outlined keeps its outline. An outlined toggle that is on keeps its container.
     */
    :host([disabled]) { cursor: default; }
    :host([disabled]) [part="container"] {
      background: color-mix(in srgb, var(--md-sys-color-on-surface) 10%, transparent);
      color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
    }
    :host([disabled]:is([variant="standard"], [variant="outlined"]:not([toggle][pressed]))) [part="container"] { background: transparent; }
    :host([disabled]) [part="container"]::after { display: none; }
    /* Backgrounds and shadows are not shown there. The standard variant has no container. */
    @media (forced-colors: active) {
      :host(:not([variant="standard"])) [part="container"] { padding: calc(var(--h5-icon-button-padding) - 1px); border: 1px solid ButtonText; }
      :host([disabled]) [part="container"] { color: GrayText; border-color: GrayText; }
      :host([toggle][pressed]:not([disabled]):not(:focus-visible)) [part="container"] { outline: 2px solid Highlight; outline-offset: -2px; }
    }
  `];
}

customElements.define('h5-icon-button', H5IconButton);
