import { css, unsafeCSS } from 'lit';
import { px } from '../../shared/css';

/**
 * A box of 18 px in the color of the text around it, and its mark drawn by its shape: a check where
 * `on` matches, a dash where `mixed` does, if given, so that the state shows without color
 * (ACC-wcag-in-the-framework §6). For the checkbox and the checkbox area without a design.
 */
export const boxHeadless = (on: string, mixed?: string) => css`
  [part="container"] { position: relative; flex: none; box-sizing: border-box; width: 18px; height: 18px; margin: 3px; border: 2px solid currentColor; border-radius: 2px; }
  [part="mark"] { position: absolute; display: none; pointer-events: none; }
  ${unsafeCSS(on)} [part="mark"] { display: block; left: 4px; top: 0; width: 4px; height: 9px; border: solid currentColor; border-width: 0 2px 2px 0; transform: rotate(45deg); }
  ${mixed ? css`${unsafeCSS(mixed)} [part="mark"] { left: 2px; top: 5px; width: 10px; height: 0; border-width: 0 0 2px; transform: none; }` : css``}
`;

interface CheckboxSize { height: number; radius: number; icon: number }

/**
 * Lays out the checkbox: its box and the icon in it, the check or the dash, which shows only when
 * the box is checked or mixed, while the mark drawn without a design stays hidden. The same in
 * every design: the host is a pointer, unless disabled, and draws no outline of its own. The frame
 * of the box, the place of the icon, the target, the state layer, the colors, the focus and the
 * dimming are the design's; forced colors are the frame's.
 */
export const checkboxFrame = (d: CheckboxSize) => css`
  :host { display: inline-flex; flex: none; vertical-align: middle; cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent; }
  :host([disabled]) { cursor: default; }
  [part="root"] { position: relative; display: flex; }
  [part="mark"] { display: none; }
  [part="container"] { box-sizing: border-box; width: ${px(d.height)}; height: ${px(d.height)}; border-radius: ${px(d.radius)}; }
  [part="icon"] { width: ${px(d.icon)}; height: ${px(d.icon)}; visibility: hidden; }
  .on [part="icon"] { visibility: visible; }
`;

/**
 * The checkbox without a design (ARCH-framework-and-designs §5): the box, an error by a double
 * border, and a target of 24 px.
 */
export const checkboxHeadless = [boxHeadless('.on', '.indeterminate'), css`
  :host { position: relative; display: inline-flex; flex: none; vertical-align: middle; cursor: pointer; outline: none; }
  [part="root"] { position: relative; display: flex; }
  [part="state"], [part="icon"] { display: none; }
  :host([disabled]) { cursor: default; color: GrayText; }
  [part="target"] { position: absolute; top: 50%; left: 50%; width: 24px; height: 24px; transform: translate(-50%, -50%); }
  .error [part="container"] { border-style: double; border-width: 3px; }
  :host(:focus-visible) [part="container"] { outline: 2px solid Highlight; outline-offset: 2px; }
`];

/**
 * A box in forced colors, where the colors of the design are replaced and a checked box would
 * vanish: it keeps system colors, framed in the color of the text, filled with Highlight and its
 * icon in HighlightText once checked, its frame thicker with an error, in GrayText once disabled.
 * The icon of each design paints in currentColor. on: the selector of a checked box's ancestor;
 * disabled and disabledOn: those of a disabled one's, and of one both disabled and checked. To be
 * put inside a forced-colors block.
 */
export const boxForced = (on: string, disabled: string[], disabledOn: string[]) => {
  const off = (part: string, of = disabled) => unsafeCSS(of.map((d) => `${d} ${part}`).join(', '));
  return css`
    [part="container"] {
      forced-color-adjust: none; border-color: CanvasText !important; background: Canvas !important; box-shadow: none !important;
      outline: 2px solid CanvasText !important; outline-offset: -2px !important; filter: none !important; opacity: 1 !important;
    }
    ${unsafeCSS(on)} [part="container"] { border-color: Highlight !important; background: Highlight !important; outline-color: Highlight !important; }
    .error [part="container"] { outline-width: 3px !important; outline-offset: -3px !important; }
    [part="icon"] { color: HighlightText !important; }
    ${off('[part="container"]')} { border-color: GrayText !important; outline-color: GrayText !important; }
    ${off('[part="container"]', disabledOn)} { background: GrayText !important; }
    ${off('[part="icon"]')} { color: Canvas !important; }
  `;
};

/**
 * The checkbox in forced colors, the same in every design: its box as boxForced draws it, ringed in
 * Highlight outside its frame while it holds the focus, its label in GrayText once disabled. Each
 * design puts it last, as it overrides the look of every state.
 */
export const checkboxForced = css`
  @media (forced-colors: active) {
    :host([disabled]) { color: GrayText; opacity: 1 !important; }
    ${boxForced('.on', [':host([disabled])'], [':host([disabled]) .on'])}
    :host(:focus-visible) [part="container"] { box-shadow: 0 0 0 2px Canvas, 0 0 0 4px Highlight !important; }
  }
`;
