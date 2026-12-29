import { css } from 'lit';

/**
 * The time picker without a design (ARCH-framework-and-designs §5): hour and minute as framed
 * buttons or inputs, the current one bold, underlined and double framed; a dial of 216 px with its hand in
 * Highlight; an invalid input doubles its border.
 */
export const timePickerHeadless = css`
  [part="picker"] { display: flex; flex-direction: column; gap: 8px; }
  [part="headline"] { font-size: .875em; }
  [part="clock"] { display: flex; align-items: center; gap: 8px; }
  .units { display: flex; align-items: flex-start; gap: 4px; }
  [part~="unit"] { box-sizing: border-box; width: 64px; min-height: 48px; margin: 0; border: 1px solid currentColor; background: transparent; color: inherit; font: inherit; font-size: 1.5em; text-align: center; }
  button[part~="unit"][part~="current"] { font-weight: bold; text-decoration: underline; border-width: 3px; border-style: double; }
  input[part~="unit"].invalid { border-style: double; border-width: 3px; }
  [part="separator"] { align-self: center; font-size: 1.5em; }
  [part="caption"] { display: block; font-size: .75em; }
  [part="periods"] { display: flex; flex-direction: column; border: 1px solid currentColor; }
  [part~="period"] { flex: 1; min-width: 24px; min-height: 24px; margin: 0; border: 0; background: transparent; color: inherit; font: inherit; }
  [part~="period"][part~="current"] { font-weight: bold; text-decoration: underline; }
  [part="dial"] { position: relative; width: 216px; height: 216px; margin: 0 auto; border: 1px solid currentColor; border-radius: 50%; touch-action: none; user-select: none; cursor: pointer; direction: ltr; }
  [part="dial"]:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
  [part="dial"][aria-disabled="true"] { cursor: default; color: GrayText; }
  [part="number"] { position: absolute; translate: -50% -50%; line-height: 20px; pointer-events: none; }
  [part="number"].disabled { color: GrayText; }
  [part="center"], [part="handle"] { position: absolute; translate: -50% -50%; border-radius: 50%; background: Highlight; pointer-events: none; }
  [part="center"] { left: 50%; top: 50%; width: 8px; height: 8px; }
  [part="handle"] { left: var(--x); top: var(--y); width: 32px; height: 32px; }
  [part="track"] { position: absolute; left: calc(50% - 1px); bottom: 50%; width: 2px; height: var(--length); background: Highlight; transform-origin: bottom; rotate: var(--angle); pointer-events: none; }
  /* The numbers again in the color on Highlight, but only as far as the handle covers them. */
  [part="covered"] { position: absolute; inset: 0; clip-path: circle(16px at var(--x) var(--y)); color: HighlightText; pointer-events: none; }
  [part="note"] { font-size: .875em; }
  [part="note"]:empty { display: none; }
  [part="mode"] { margin-right: auto; }
`;
