import { css, unsafeCSS } from 'lit';
import design from '../spec/design.compact.json';
import { ButtonElement, type ButtonVariant } from '../element';
import { px } from '../../../shared/css';
import { color, focusRing, font, tint } from '../../../shared/compact/css';

const d = design.sizes.default;
const { outlined } = design.variants;
/** Values that compact does not have get the look that comes closest. tonal is the neutral filled button (ADR 021). */
const variants: Record<ButtonVariant, { container?: string; label: string; outline?: string }> = { ...design.variants, elevated: outlined };
const variantCss = Object.entries(variants).map(([name, v]) => `
  :host([variant="${name}"]) button {
    --container: ${v.container ? color(v.container) : 'transparent'};
    color: ${color(v.label)}; border-color: ${v.outline ? color(v.outline) : 'transparent'};
  }`).join('');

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
  `, unsafeCSS(variantCss)];
}

customElements.define('h5-button', H5Button);
