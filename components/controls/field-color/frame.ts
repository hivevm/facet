import { css } from 'lit';
import { fieldHeadless, panelHeadless, px } from '../../shared/css';
import { tooltipHeadless } from '../../widgets/tooltip/frame';
import { colorPickerHeadless } from '../../shared/pickers/color-picker/frame';

/**
 * Lays out what the color field adds to the frame of every field. The same in every design: the
 * field anchors the color picker; its button shows the color as a swatch in the place of an icon,
 * with room around it for the target, and draws no focus ring of its own. The corners of button
 * and swatch, the line of the swatch, the focus ring around it and colors are the design's.
 */
export const fieldColorFrame = (d: { iconTarget: number; swatch: number }) => css`
  [part="field"] { anchor-name: --field; }
  [part="button"] { padding: ${px((d.iconTarget - d.swatch) / 2)}; }
  [part="button"]:focus-visible { outline: none; }
  [part="swatch"] { display: block; box-sizing: border-box; width: ${px(d.swatch)}; height: ${px(d.swatch)}; }
`;

/**
 * The color field without a design (ARCH-framework-and-designs §5): a field whose button shows the
 * color, framed, struck through while there is none; the color picker beside it.
 */
export const fieldColorHeadless = [tooltipHeadless, fieldHeadless, panelHeadless, colorPickerHeadless, css`
  [part="swatch"] { display: block; box-sizing: border-box; width: 18px; height: 18px; border: 1px solid currentColor; forced-color-adjust: none; }
  [part="swatch"].empty { background: linear-gradient(to top right, transparent calc(50% - 1px), currentColor 50%, transparent calc(50% + 1px)); }
`];
