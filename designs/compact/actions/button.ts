import { css, unsafeCSS } from 'lit';
import design from './button.json';
import type { ButtonVariant } from '../../../components/actions/button/element';
import type { DesignEntry } from '../../../components/shared/design';
import { buttonFrame } from '../../../components/actions/button/frame';
import { px } from '../../../components/shared/css';
import { color, focusRing, font, tint } from '../css';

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

/** The button in compact: its sizes and colors on the frame, outlined unless the page says else. */
export const button: DesignEntry = {
  styles: [buttonFrame, css`
    button {
      justify-content: center; gap: ${px(d.gap)}; height: ${px(d.height)}; margin: 0; padding: 0 ${px(d.padding - d.outline)};
      border: ${px(d.outline)} solid; border-radius: ${px(d.radius)}; background: var(--container);
      font-family: ${font}; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; font-weight: ${d.fontWeight};
    }
    button:hover { background: ${tint('var(--container)', 6)}; }
    button:active { background: ${tint('var(--container)', 12)}; }
    button:focus-visible { ${focusRing} }
    [part="icon"] { width: ${px(d.icon)}; height: ${px(d.icon)}; }
    ::slotted([slot="icon"]) { pointer-events: none; }
    :host([disabled]) button { opacity: .45; background: var(--container); }
    @media (forced-colors: active) {
      :host([toggle][pressed]) button:not(:focus-visible) { outline: 2px solid Highlight; outline-offset: -2px; }
    }
  `, unsafeCSS(variantCss)],
  defaults: { variant: 'outlined' },
};
