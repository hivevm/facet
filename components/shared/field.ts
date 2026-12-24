import { css, unsafeCSS } from 'lit';

interface FieldSize {
  height: number; padding: number; fontSize: number; labelSize: number; supportSize: number;
  radius: number; indicator: number; indicatorFocus: number;
  paddingBlock: number; paddingOutlined: number; lineHeight: number; labelLineHeight: number; supportLineHeight: number; supportGap: number;
}
interface FieldVariants { filled: { container: string; outline: string }; outlined: { outline: string } }

interface FieldColors { input: string; label: string; supporting: string; hover: string; focus: string; error: string }

export const color = (role: string) => unsafeCSS(`var(--md-sys-color-${role})`);
export const px = (n: number) => unsafeCSS(`${n}px`);

/**
 * Frame of text field and select: container, floating label, indicator, supporting text.
 * Expects the parts field, label and support, and the class "control" on the element with the value.
 * The field has the class "populated" when there is a value and "error" when there is an error.
 */
export const fieldStyles = (d: FieldSize, { filled, outlined }: FieldVariants, c: FieldColors) => css`
  :host { display: inline-block; width: 260px; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
  [part="field"] { position: relative; height: ${px(d.height)}; border-radius: ${px(d.radius)}; }
  .control {
    box-sizing: border-box; width: 100%; height: 100%; border: 0; outline: 0; background: transparent;
    padding: ${px(d.paddingOutlined)} ${px(d.padding)}; border-radius: inherit; font: inherit; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)};
    color: ${color(c.input)}; caret-color: ${color(c.focus)};
  }
  [part="label"] {
    position: absolute; left: ${px(d.padding)}; top: 50%; transform: translateY(-50%); pointer-events: none;
    font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; color: ${color(c.label)};
  }
  [part="field"]:focus-within [part="label"] { color: ${color(c.focus)}; }
  [part="field"]:is(:focus-within, .populated) [part="label"] { font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; }

  :host([variant="filled"]) [part="field"] {
    background: ${color(filled.container)}; border-radius: ${px(d.radius)} ${px(d.radius)} 0 0;
    box-shadow: inset 0 ${px(-d.indicator)} 0 ${color(filled.outline)};
  }
  :host([variant="filled"]) [part="field"]:hover {
    background: color-mix(in srgb, ${color(c.hover)} 8%, ${color(filled.container)});
    box-shadow: inset 0 ${px(-d.indicator)} 0 ${color(c.hover)};
  }
  :host([variant="filled"]) .control { padding-top: ${px(d.height - d.paddingBlock - d.lineHeight)}; padding-bottom: ${px(d.paddingBlock)}; }
  :host([variant="filled"]) [part="field"]:is(:focus-within, .populated) [part="label"] { top: ${px(d.paddingBlock + d.labelLineHeight / 2)}; }
  :host([variant="filled"]) [part="field"]:focus-within { box-shadow: inset 0 ${px(-d.indicatorFocus)} 0 ${color(c.focus)}; }

  :host([variant="outlined"]) [part="field"] { box-shadow: inset 0 0 0 ${px(d.indicator)} ${color(outlined.outline)}; }
  :host([variant="outlined"]) [part="field"]:hover { box-shadow: inset 0 0 0 ${px(d.indicator)} ${color(c.hover)}; }
  :host([variant="outlined"]) [part="field"]:focus-within { box-shadow: inset 0 0 0 ${px(d.indicatorFocus)} ${color(c.focus)}; }
  :host([variant="outlined"]) [part="field"]:is(:focus-within, .populated) [part="label"] {
    top: 0; left: ${px(d.padding - 4)}; padding: 0 4px; background: var(--md-sys-color-surface);
  }

  :host([variant]) [part="field"].error { box-shadow: inset 0 0 0 0 transparent, inset 0 -3px 0 ${color(c.error)}; }
  :host([variant="outlined"]) [part="field"].error { box-shadow: inset 0 0 0 2px ${color(c.error)}; }
  [part="field"].error [part="label"] { color: ${color(c.error)} !important; }

  [part="support"] { min-height: ${px(d.supportLineHeight)}; padding: ${px(d.supportGap)} ${px(d.padding)} 0; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(c.supporting)}; }
  [part="support"].error { color: ${color(c.error)}; }
  :host([disabled]) { opacity: .38; }
  :host([disabled]) [part="field"] { pointer-events: none; }
`;
