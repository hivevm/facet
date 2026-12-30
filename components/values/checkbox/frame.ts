import { css, unsafeCSS } from 'lit';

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
