import { css, unsafeCSS } from 'lit';

interface FieldSize {
  height: number; padding: number; fontSize: number; labelSize: number; supportSize: number;
  radius: number; indicator: number; indicatorFocus: number;
}
interface FieldVariants { filled: { container: string; outline: string }; outlined: { outline: string } }

export const color = (role: string) => unsafeCSS(`var(--md-sys-color-${role})`);
export const px = (n: number) => unsafeCSS(`${n}px`);

/**
 * Frame of text field and select: container, floating label, indicator, supporting text.
 * Expects the parts field, label and support, and the class "control" on the element with the value.
 * The field has the class "populated" when there is a value and "error" when there is an error.
 */
export const fieldStyles = (d: FieldSize, { filled, outlined }: FieldVariants) => css`
  :host { display: inline-block; width: 260px; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
  [part="field"] { position: relative; height: ${px(d.height)}; border-radius: ${px(d.radius)}; }
  .control {
    box-sizing: border-box; width: 100%; height: 100%; border: 0; outline: 0; background: transparent;
    padding: 0 ${px(d.padding)}; border-radius: inherit; font: inherit; font-size: ${px(d.fontSize)};
    color: var(--md-sys-color-on-surface); caret-color: var(--md-sys-color-primary);
  }
  [part="label"] {
    position: absolute; left: ${px(d.padding)}; top: 50%; transform: translateY(-50%); pointer-events: none;
    font-size: ${px(d.fontSize)}; line-height: 1.33; color: var(--md-sys-color-on-surface-variant);
  }
  [part="field"]:focus-within [part="label"] { color: var(--md-sys-color-primary); }
  [part="field"]:is(:focus-within, .populated) [part="label"] { font-size: ${px(d.labelSize)}; }

  :host([variant="filled"]) [part="field"] {
    background: ${color(filled.container)}; border-radius: ${px(d.radius)} ${px(d.radius)} 0 0;
    box-shadow: inset 0 ${px(-d.indicator)} 0 ${color(filled.outline)};
  }
  :host([variant="filled"]) .control { padding-top: 16px; }
  :host([variant="filled"]) [part="field"]:is(:focus-within, .populated) [part="label"] { top: 16px; }
  :host([variant="filled"]) [part="field"]:focus-within { box-shadow: inset 0 ${px(-d.indicatorFocus)} 0 var(--md-sys-color-primary); }

  :host([variant="outlined"]) [part="field"] { box-shadow: inset 0 0 0 ${px(d.indicator)} ${color(outlined.outline)}; }
  :host([variant="outlined"]) [part="field"]:focus-within { box-shadow: inset 0 0 0 ${px(d.indicatorFocus)} var(--md-sys-color-primary); }
  :host([variant="outlined"]) [part="field"]:is(:focus-within, .populated) [part="label"] {
    top: 0; left: ${px(d.padding - 4)}; padding: 0 4px; background: var(--md-sys-color-surface);
  }

  :host([variant]) [part="field"].error { box-shadow: inset 0 0 0 0 transparent, inset 0 -3px 0 var(--md-sys-color-error); }
  :host([variant="outlined"]) [part="field"].error { box-shadow: inset 0 0 0 2px var(--md-sys-color-error); }
  [part="field"].error [part="label"] { color: var(--md-sys-color-error) !important; }

  [part="support"] { min-height: 16px; padding: 4px ${px(d.padding)} 0; font-size: ${px(d.supportSize)}; line-height: 16px; color: var(--md-sys-color-on-surface-variant); }
  [part="support"].error { color: var(--md-sys-color-error); }
  :host([disabled]) { opacity: .38; }
`;
