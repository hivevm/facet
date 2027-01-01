import { css } from 'lit';
import design from './field-color.json';
import type { Entry } from '../../../components/shared/design';
import { fieldColorFrame } from '../../../components/controls/field-color/frame';
import { px } from '../../../components/shared/css';
import { color, focusRing } from '../css';
import { iconRoles } from '../icon-roles';
import { compactFieldStyles, compactSideStyles } from '../field';
import { compactColorPickerStyles } from '../color-picker';
import { compactPickerButtons } from '../panel';

const d = design.sizes.default;

export const fieldColor: Entry<'field-color'> = {
  icons: iconRoles('clear'),
  options: { buttons: compactPickerButtons },
  styles: [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), fieldColorFrame(d), css`
    /* The corners of button and swatch, the focus ring around the swatch. */
    [part="button"] { border-radius: ${px(d.swatchRadius)}; }
    [part="button"]:focus-visible [part="swatch"] { ${focusRing} }
    [part="swatch"] {
      border-radius: ${px(d.swatchRadius)}; border: 1px solid ${color(design.colors.swatch)}; forced-color-adjust: none;
    }
    /* No color: empty, struck through. */
    [part="swatch"].empty { background: linear-gradient(to top right, transparent calc(50% - 1px), ${color(design.colors.swatch)} 50%, transparent calc(50% + 1px)); }
  `, ...compactColorPickerStyles(d.height)],
};

