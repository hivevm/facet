import { css, unsafeCSS } from 'lit';

interface FieldSize {
  height: number; padding: number; paddingBlock: number; radius: number; outline: number; outlineFocus: number;
  fontSize: number; lineHeight: number; labelSize: number; labelLineHeight: number; supportSize: number; supportLineHeight: number; supportGap: number;
}
interface FieldVariants { filled: { container: string }; outlined: { outline: string } }
interface FieldColors { input: string; label: string; supporting: string; hover: string; focus: string; error: string }

export const color = (role: string) => unsafeCSS(`var(--md-sys-color-${role})`);
export const px = (n: number) => unsafeCSS(`${n}px`);

/**
 * Frame of text field, select and color field: container, floating label, supporting text.
 * Expects the parts field, label and support, and the class "control" on the element with the value.
 * The field has the class "populated" when there is a value and "error" when there is an error.
 */
export const fieldStyles = (d: FieldSize, { filled, outlined }: FieldVariants, c: FieldColors) => css`
  :host { display: inline-block; width: 260px; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
  [part="field"] {
    --line: ${color(outlined.outline)}; --width: ${px(d.outline)}; --layer: 0%;
    position: relative; height: ${px(d.height)}; border-radius: ${px(d.radius)};
  }
  [part="field"]:hover { --line: ${color(c.hover)}; --layer: 8%; }
  [part="field"]:focus-within { --line: ${color(c.focus)}; --width: ${px(d.outlineFocus)}; --layer: 10%; }
  [part="field"].error { --line: ${color(c.error)}; }
  :host([variant="filled"]) [part="field"] { background: color-mix(in srgb, ${color(c.hover)} var(--layer), ${color(filled.container)}); }
  :host([variant="outlined"]) [part="field"] { box-shadow: inset 0 0 0 var(--width) var(--line); }

  .control {
    box-sizing: border-box; width: 100%; height: 100%; border: 0; outline: 0; background: transparent;
    padding: ${px(d.height - d.paddingBlock - d.lineHeight)} ${px(d.padding)} ${px(d.paddingBlock)}; border-radius: inherit;
    font: inherit; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)};
    color: ${color(c.input)}; caret-color: ${color(c.focus)};
  }
  [part="label"] {
    position: absolute; left: ${px(d.padding)}; top: 50%; transform: translateY(-50%); pointer-events: none;
    font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; color: ${color(c.label)};
  }
  [part="field"]:is(:focus-within, .populated) [part="label"] {
    top: ${px(d.paddingBlock + d.labelLineHeight / 2)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)};
  }
  [part="field"]:focus-within [part="label"] { color: ${color(c.focus)}; }
  [part="field"].error [part="label"] { color: ${color(c.error)}; }

  [part="support"] { min-height: ${px(d.supportLineHeight)}; padding: ${px(d.supportGap)} ${px(d.padding)} 0; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(c.supporting)}; }
  [part="support"].error { color: ${color(c.error)}; }
  :host([disabled]) { opacity: .38; }
  :host([disabled]) [part="field"] { pointer-events: none; }
  /* Backgrounds and shadows are not shown there. */
  @media (forced-colors: active) {
    [part="field"] { outline: ${px(d.outline)} solid CanvasText; outline-offset: ${px(-d.outline)}; }
    [part="field"]:focus-within { outline: ${px(d.outlineFocus)} solid Highlight; outline-offset: ${px(-d.outlineFocus)}; }
  }
`;
