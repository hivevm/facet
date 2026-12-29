import { css, unsafeCSS } from 'lit';
import design from '../spec/design.carbon.json';
import { ButtonElement, type ButtonVariant } from '../element';
import { px } from '../../../shared/css';
import { color, font, shade, tint } from '../../../shared/carbon/css';

const d = design.sizes.default;
const { tonal, outlined } = design.variants;
type Variant = { container?: string; label: string; outline?: string };
/** --label: the hover of tertiary fills the button with it. */
const look = (host: string, v: Variant) => `
  :host(${host}) button {
    --container: ${v.container ? color(v.container) : 'transparent'}; --label: ${color(v.label)};
    color: var(--label); border-color: ${v.outline ? color(v.outline) : 'transparent'};
  }`;
/** Carbon has no elevated button: it gets the look of the secondary one. */
const variants: Record<ButtonVariant, Variant> = { ...design.variants, elevated: tonal };
const tones: Record<ButtonVariant, Variant> = { ...design.tones.error, elevated: design.tones.error.tonal };
const pressed = design.pressed.filled;
const variantCss = Object.entries(variants).map(([name, v]) => look(`[variant="${name}"]`, v)).join('')
  // An action that destroys, as the danger buttons of Carbon (DSGN-tones-by-meaning). A toggle
  // takes no tone; disabled, it looks as the others.
  + Object.entries(tones).map(([name, v]) => look(`[variant="${name}"][tone="error"]:not([toggle]):not([disabled])`, v)).join('')
  // A toggle (CMP-buttons-and-toggles): off, primary and secondary look tertiary, as they look on
  // otherwise; on, as the selected segment.
  + look(':is([variant="filled"], [variant="tonal"], [variant="elevated"])[toggle]:not([pressed]):not([disabled])', outlined)
  + look('[toggle][pressed]:not([disabled])', pressed);
/** Primary and secondary darken on hover. A toggle that is off looks tertiary and darkens as it. */
const filled = ':host(:is([variant="filled"], [variant="tonal"], [variant="elevated"]):not([toggle]))';
const tertiary = ':host(:is([variant="outlined"]:not([toggle][pressed]), :is([variant="filled"], [variant="tonal"], [variant="elevated"])[toggle]:not([pressed])):not([disabled]))';
/**
 * Ghost: hover adds a layer of the label color, and the label turns to text-primary, an error keeps
 * its color.
 */
const ghost = ':host([variant="text"]:not([toggle][pressed]))', ghostNeutral = ':host([variant="text"]:not([toggle][pressed]):not([tone="error"]))';
const on = ':host([toggle][pressed]:not([disabled]))';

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
    ${unsafeCSS(tertiary)} button:is(:hover, :active, :focus-visible) { --container: var(--label); color: ${color('text-inverse')}; }
    ${unsafeCSS(tertiary)} button:active { --container: ${shade('var(--label)', 24)}; }
    ${unsafeCSS(ghost)} button:hover { background: ${tint('transparent', 8)}; }
    ${unsafeCSS(ghost)} button:active { background: ${tint('transparent', 16)}; }
    ${unsafeCSS(ghostNeutral)} button:is(:hover, :active) { color: ${color('text-primary')}; }
    ${unsafeCSS(on)} button:hover { background: ${tint(`var(--h5-carbon-${pressed.container})`, 10)}; }
    ${unsafeCSS(on)} button:active { background: ${tint(`var(--h5-carbon-${pressed.container})`, 18)}; }
    ${unsafeCSS(on)} button:focus-visible { box-shadow: inset 0 0 0 1px ${color('focus')}, inset 0 0 0 3px ${color('focus-inset')}; }
    button:focus-visible { outline: none; border-color: ${color('focus')}; box-shadow: inset 0 0 0 1px ${color('focus')}, inset 0 0 0 2px ${color('background')}; }
    :host([disabled]) button { cursor: default; background: ${color('text-disabled')}; color: ${color('border-strong')}; border-color: transparent; }
    :host([disabled]:is([variant="outlined"], [variant="text"])) button { background: transparent; color: ${color('text-disabled')}; }
    :host([disabled][variant="outlined"]) button { border-color: ${color('text-disabled')}; }
    @media (forced-colors: active) {
      button { border-color: ButtonText; } button:focus-visible { outline: 2px solid Highlight; }
      :host([toggle][pressed]) button:not(:focus-visible) { outline: 2px solid Highlight; outline-offset: -2px; }
    }
  `, unsafeCSS(variantCss)];
}

customElements.define('h5-button', H5Button);
