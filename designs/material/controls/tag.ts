import { css, unsafeCSS } from 'lit';
import design from './tag.json';
import type { Entry } from '../../../components/shared/design';
import { tagFrame } from '../../../components/controls/tag/frame';
import { color } from '../css';

/** The tones: each a part of the tag, in the colors of its roles. */
const variants: Record<string, { container: string; text: string; dot?: string; border?: string }> = design.variants;
const tones = Object.entries(variants).map(([name, v]) => css`
  [part~="${unsafeCSS(name)}"] { background: ${color(v.container)}; color: ${color(v.text)};${v.border ? css` border-color: ${color(v.border)};` : css``} }
  ${v.dot ? css`[part~="${unsafeCSS(name)}"] [part~="dot"] { background: ${color(v.dot)}; }` : css``}
`);

export const tag: Entry<'tag'> = {
  styles: [tagFrame(design.sizes.default), ...tones, css`
    [part~="tag"] { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); font-weight: 500; letter-spacing: 0.5px; }
  `],
};
