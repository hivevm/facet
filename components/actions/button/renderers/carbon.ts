import { css, unsafeCSS } from 'lit';
import design from '../spec/design.carbon.json';
import { ButtonElement, type ButtonVariant } from '../element';
import { px } from '../../../shared/css';
import { color, font, shade, tint } from '../../../shared/carbon/css';

const d = design.sizes.default;
const { tonal, outlined } = design.variants;
type Variant = { container?: string; label: string; outline?: string };
/** Carbon has no elevated button: it gets the look of the secondary one. */
const variants: Record<ButtonVariant, Variant> = { ...design.variants, elevated: tonal };
const variantCss = Object.entries(variants).map(([name, v]) => `
  :host([variant="${name}"]) button {
    --container: ${v.container ? color(v.container) : 'transparent'};
    color: ${color(v.label)}; border-color: ${v.outline ? color(v.outline) : 'transparent'};
  }`).join('');
/** Outlined and text keep their container, hover adds a layer of the label color. */
const filled = ':host(:is([variant="filled"], [variant="tonal"], [variant="elevated"]))';

export class H5Button extends ButtonElement {
  constructor() { super('filled'); }

  static styles = [css`
    :host { display: inline-block; vertical-align: middle; }
    button {
      position: relative; display: inline-flex; align-items: center; box-sizing: border-box; height: ${px(d.height)}; margin: 0;
      padding: 0 ${px(d.paddingEnd - d.outline)} 0 ${px(d.padding - d.outline)};
      border: ${px(d.outline)} solid; border-radius: ${px(d.radius)}; background: var(--container);
      font-family: ${font}; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; font-weight: ${d.fontWeight}; letter-spacing: .16px;
      text-align: left; white-space: nowrap; cursor: pointer;
    }
    /* The icon stands at the end, in the room of the right padding. */
    [part="icon"] { position: absolute; right: ${px(d.iconEnd - d.outline)}; display: inline-flex; width: ${px(d.icon)}; height: ${px(d.icon)}; }
    [part="icon"][hidden] { display: none; }
    ::slotted([slot="icon"]) { width: 100%; height: 100%; fill: currentColor; pointer-events: none; }
    ${unsafeCSS(filled)} button:hover { background: ${shade('var(--container)', 12)}; }
    ${unsafeCSS(filled)} button:active { background: ${shade('var(--container)', 24)}; }
    :host([variant="outlined"]) button:is(:hover, :active, :focus-visible) { --container: ${color(outlined.label)}; color: ${color('text-inverse')}; }
    :host([variant="outlined"]) button:active { --container: ${shade(color(outlined.label).cssText, 24)}; }
    :host([variant="text"]) button:hover { background: ${tint('transparent', 8)}; color: ${color('text-primary')}; }
    :host([variant="text"]) button:active { background: ${tint('transparent', 16)}; color: ${color('text-primary')}; }
    button:focus-visible { outline: none; border-color: ${color('focus')}; box-shadow: inset 0 0 0 1px ${color('focus')}, inset 0 0 0 2px ${color('background')}; }
    :host([disabled]) button { cursor: default; background: ${color('text-disabled')}; color: ${color('border-strong')}; border-color: transparent; }
    :host([disabled]:is([variant="outlined"], [variant="text"])) button { background: transparent; color: ${color('text-disabled')}; }
    :host([disabled][variant="outlined"]) button { border-color: ${color('text-disabled')}; }
    @media (forced-colors: active) { button { border-color: ButtonText; } button:focus-visible { outline: 2px solid Highlight; } }
  `, unsafeCSS(variantCss)];
}

customElements.define('h5-button', H5Button);
