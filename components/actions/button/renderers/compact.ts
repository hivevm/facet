import { css, unsafeCSS } from 'lit';
import design from '../spec/design.compact.json';
import { ButtonElement, type ButtonVariant } from '../element';
import { px } from '../../../shared/css';
import { color, focusRing, font, tint } from '../../../shared/compact/css';

const d = design.sizes.default;
type Look = { container?: string; label: string; outline?: string };
const { outlined } = design.variants;
const look = (host: string, v: Look) => `
  :host(${host}) button {
    --container: ${v.container ? color(v.container) : 'transparent'};
    color: ${color(v.label)}; border-color: ${v.outline ? color(v.outline) : 'transparent'};
  }`;
/**
 * Values that compact does not have get the look that comes closest. tonal is the neutral filled
 * button (DSGN-compact-for-workspaces).
 */
const variants: Record<ButtonVariant, Look> = { ...design.variants, elevated: outlined };
const tones: Record<ButtonVariant, Look> = { ...design.tones.error, elevated: design.tones.error.outlined };
const pressed: Record<ButtonVariant, Look> = { ...design.pressed, elevated: design.pressed.outlined };
const variantCss = Object.entries(variants).map(([name, v]) => look(`[variant="${name}"]`, v)).join('')
  // An action that destroys (DSGN-tones-by-meaning). A toggle takes no tone.
  + Object.entries(tones).map(([name, v]) => look(`[variant="${name}"][tone="error"]:not([toggle])`, v)).join('')
  // A toggle (CMP-buttons-and-toggles): off, filled and tonal look outlined, as they look on
  // otherwise; on, in the accent.
  + look(':is([variant="filled"], [variant="tonal"])[toggle]:not([pressed])', outlined)
  + Object.entries(pressed).map(([name, v]) => look(`[variant="${name}"][toggle][pressed]`, v)).join('');

export class H5Button extends ButtonElement {
  constructor() { super('outlined'); }

  static styles = [css`
    :host { display: inline-block; vertical-align: middle; }
    button {
      display: inline-flex; align-items: center; justify-content: center; gap: ${px(d.gap)};
      box-sizing: border-box; height: ${px(d.height)}; margin: 0; padding: 0 ${px(d.padding - d.outline)};
      border: ${px(d.outline)} solid; border-radius: ${px(d.radius)}; background: var(--container);
      font-family: ${font}; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; font-weight: ${d.fontWeight};
      white-space: nowrap; cursor: pointer;
    }
    button:hover { background: ${tint('var(--container)', 6)}; }
    button:active { background: ${tint('var(--container)', 12)}; }
    button:focus-visible { ${focusRing} }
    [part="icon"] { display: inline-flex; width: ${px(d.icon)}; height: ${px(d.icon)}; }
    [part="icon"][hidden] { display: none; }
    ::slotted([slot="icon"]) { width: 100%; height: 100%; fill: currentColor; pointer-events: none; }
    :host([disabled]) button { cursor: default; opacity: .45; background: var(--container); }
    @media (forced-colors: active) {
      :host([toggle][pressed]) button:not(:focus-visible) { outline: 2px solid Highlight; outline-offset: -2px; }
    }
  `, unsafeCSS(variantCss)];
}

customElements.define('h5-button', H5Button);
