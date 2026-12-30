import { css, unsafeCSS } from 'lit';
import { px } from '../../shared/css';

interface TagSize { height: number; padding: number; dot: number; gap: number; fontSize: number; border: number }
type Colors = Record<string, { container: string; text: string; dot?: string; border?: string }>;

/**
 * Shape, dot and pulse. The same in every design, only sizes and colors differ. The ring of a
 * pulsing dot grows and fades, without motion it stays (DSGN-tones-by-meaning).
 */
export const tagFrame = (d: TagSize, variants: Colors, color: (role: string) => ReturnType<typeof unsafeCSS>) => [css`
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
    [part~="tag"] { border-color: CanvasText; }
    [part~="dot"] { background: CanvasText !important; }
  }
`, ...Object.entries(variants).map(([name, v]) => css`
  [part~="${unsafeCSS(name)}"] { background: ${color(v.container)}; color: ${color(v.text)};${v.border ? css` border-color: ${color(v.border)};` : css``} }
  ${v.dot ? css`[part~="${unsafeCSS(name)}"] [part~="dot"] { background: ${color(v.dot)}; }` : css``}
`)];

/**
 * The tag without a design (ARCH-framework-and-designs §5): framed in the color of the text, the
 * dot in it; its label says the tone. It has no tones of its own: no variants, and so no color
 * roles to resolve.
 */
export const tagHeadless = [...tagFrame({ height: 24, padding: 8, dot: 8, gap: 6, fontSize: 14, border: 1 }, {}, () => unsafeCSS('')), css`
  [part~="tag"] { border-color: currentColor; }
`];
