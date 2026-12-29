import { css } from 'lit';
import { fieldHeadless, panelHeadless } from '../../shared/css';
import { tooltipHeadless } from '../../others/tooltip/frame';
import { colorPickerHeadless } from '../../shared/pickers/color-picker/frame';

/**
 * The color field without a design (ARCH-framework-and-designs §5): a field whose button shows the
 * color, framed, struck through while there is none; the color picker beside it.
 */
export const fieldColorHeadless = [tooltipHeadless, fieldHeadless, panelHeadless, colorPickerHeadless, css`
  [part="swatch"] { display: block; box-sizing: border-box; width: 18px; height: 18px; border: 1px solid currentColor; forced-color-adjust: none; }
  [part="swatch"].empty { background: linear-gradient(to top right, transparent calc(50% - 1px), currentColor 50%, transparent calc(50% + 1px)); }
`];
