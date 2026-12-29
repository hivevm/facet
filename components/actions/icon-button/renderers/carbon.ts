import { css, html, unsafeCSS } from 'lit';
import design from '../spec/design.carbon.json';
import { IconButtonElement } from '../element';
import { px } from '../../../shared/css';
import { color, focusRing, tint } from '../../../shared/carbon/css';

const d = design.sizes.default;
const on = design.pressed.standard, filled = design.variants.filled, error = design.tones.error;
/**
 * filled: the one action of a view that is an icon alone, as the primary button (issue #42). A
 * toggle shows standard while it is off, so that on stays distinct. The focus line gets an inner
 * line in focus-inset, as it has the color of button-primary.
 */
const solid = (host: string, v: { container: string; icon: string }) => `
  :host(${host}:not([disabled])) [part="container"] { background: ${color(v.container)}; color: ${color(v.icon)}; }
  :host(${host}:not([disabled]):focus-visible) [part="container"] { box-shadow: inset 0 0 0 3px ${color('focus-inset')}; }
  :host(${host}:not([disabled]):hover) [part="container"] { background: ${tint(`var(--h5-carbon-${v.container})`, 10)}; }
  :host(${host}:not([disabled]):active) [part="container"] { background: ${tint(`var(--h5-carbon-${v.container})`, 18)}; }`;

export class H5IconButton extends IconButtonElement {
  constructor() { super('standard'); }

  render() { return html`<span part="container"><span part="icon">${this.icon()}</span></span>`; }

  static styles = [unsafeCSS(solid('[variant="filled"]:not([toggle])', filled)
    // An action that destroys (DSGN-tones-by-meaning). A toggle takes no tone.
    + solid('[variant="filled"][tone="error"]:not([toggle])', error.filled)
    + `:host(:not([variant="filled"])[tone="error"]:not([toggle]):not([disabled])) [part="container"] { color: ${color(error.standard.icon)}; }`
    // Disabled, as the disabled primary button.
    + `:host([variant="filled"][disabled]:not([toggle])) [part="container"] { background: ${color('text-disabled')}; color: ${color('border-strong')}; }`), css`
    :host { display: inline-flex; flex: none; vertical-align: middle; cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent; }
    [part="container"] { display: flex; box-sizing: border-box; width: ${px(d.height)}; height: ${px(d.height)}; padding: ${px(d.padding)};
      border-radius: ${px(d.radius)}; color: ${color(design.variants.standard.icon)}; }
    :host(:hover) [part="container"] { background: ${tint('transparent', 10)}; }
    :host(:active) [part="container"] { background: ${tint('transparent', 18)}; }
    :host(:focus-visible) [part="container"] { ${focusRing} }
    [part="icon"] { display: flex; width: ${px(d.icon)}; height: ${px(d.icon)}; }
    ::slotted(*) { width: 100%; height: 100%; fill: currentColor; pointer-events: none; }
    :host([disabled]) { cursor: default; }
    :host([disabled]) [part="container"] { color: ${color('text-disabled')}; }
    :host([disabled]) [part="container"] { background: none; }
    /*
     * On: as the selected segment of the segmented button. The focus line gets an inner line in
     * focus-inset, so that it shows on the dark container.
     */
    :host([toggle][pressed]:not([disabled])) [part="container"] { background: ${color(on.container)}; color: ${color(on.icon)}; }
    :host([toggle][pressed]:not([disabled]):hover) [part="container"] { background: ${tint(`var(--h5-carbon-${on.container})`, 10)}; }
    :host([toggle][pressed]:not([disabled]):active) [part="container"] { background: ${tint(`var(--h5-carbon-${on.container})`, 18)}; }
    :host([toggle][pressed]:not([disabled]):focus-visible) [part="container"] { box-shadow: inset 0 0 0 3px ${color('focus-inset')}; }
    :host([toggle][pressed][disabled]) [part="container"] { box-shadow: inset 0 0 0 1px ${color('text-disabled')}; }
    @media (forced-colors: active) {
      :host([toggle][pressed]:not(:focus-visible)) [part="container"] { outline: 2px solid Highlight; outline-offset: -2px; }
      /* Disabled: the system color for it, as the colors of the design are replaced there. */
      :host([disabled]) [part="container"] { color: GrayText; }
      :host([toggle][pressed][disabled]) [part="container"] { outline-color: GrayText; }
    }
  `];
}

customElements.define('h5-icon-button', H5IconButton);
