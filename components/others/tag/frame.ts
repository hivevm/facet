import { css } from 'lit';
import { px } from '../../shared/css';

interface TagSize { height: number; padding: number; dot: number; gap: number; fontSize: number; border: number }

/**
 * Shape, dot and pulse. The same in every design, only sizes differ; the design colors its tones,
 * each a part such as `success`, after the frame. The ring of a pulsing dot grows and fades,
 * without motion it stays (DSGN-tones-by-meaning).
 */
export const tagFrame = (d: TagSize) => css`
  :host { display: inline-flex; vertical-align: middle; max-width: 100%; }
  :host([hidden]) { display: none; }
  [part~="tag"] {
    display: inline-flex; align-items: center; gap: ${px(d.gap)}; box-sizing: border-box; max-width: 100%;
    height: ${px(d.height)}; padding: 0 ${px(d.padding)}; border: ${px(d.border)} solid transparent; border-radius: ${px(d.height / 2)};
    font-size: ${px(d.fontSize)}; line-height: 1; white-space: nowrap;
  }
  [part~="label"] { overflow: hidden; text-overflow: ellipsis; }
  [part~="dot"] { position: relative; flex: none; width: ${px(d.dot)}; height: ${px(d.dot)}; border-radius: 50%; background: currentColor; }
  [part~="active"]::after {
    content: ""; position: absolute; inset: 0; border-radius: 50%; background: inherit; animation: pulse 1.6s ease-out infinite;
  }
  @keyframes pulse { from { transform: scale(1); opacity: 0.6; } to { transform: scale(2.5); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { [part~="active"]::after { animation: none; transform: scale(1.75); opacity: 0.35; } }
  .read { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  @media (forced-colors: active) {
    /* The frame, also of a design whose tag has no border: drawn inside, its size kept. */
    [part~="tag"] { border-color: CanvasText;${d.border ? css`` : css` outline: 1px solid CanvasText; outline-offset: -1px;`} }
    [part~="dot"] { background: CanvasText !important; }
  }
`;

/**
 * The tag without a design (ARCH-framework-and-designs §5): framed in the color of the text, the
 * dot in it; its label says the tone. It has no tones of its own.
 */
export const tagHeadless = [tagFrame({ height: 24, padding: 8, dot: 8, gap: 6, fontSize: 14, border: 1 }), css`
  [part~="tag"] { border-color: currentColor; }
`];
