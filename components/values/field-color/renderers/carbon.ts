import { css } from 'lit';
import design from '../spec/design.carbon.json';
import { FieldColorElement } from '../element';
import { px } from '../../../shared/css';
import { color, focusRing } from '../../../shared/carbon/css';
import { icons } from '../../../shared/carbon/icons';
import { carbonFieldStyles, carbonSideStyles } from '../../../shared/carbon/field';
import { carbonColorPicker, carbonColorPickerStyles } from '../../../shared/carbon/color-picker';

const d = design.sizes.default;

export class H5FieldColor extends FieldColorElement {
  protected readonly colorPicker = carbonColorPicker;
  protected readonly clearIcon = icons.close;
  constructor() { super('outlined'); }

  static styles = [carbonFieldStyles(d, { ...design.colors, ...design.variants.outlined }), carbonSideStyles(d, design.colors), css`
    [part="field"] { anchor-name: --field; }
    /* The color button: the swatch instead of an icon, with the focus ring around it. */
    [part="button"] { border-radius: ${px(d.swatchRadius)}; padding: ${px((d.iconTarget - d.swatch) / 2)}; }
    [part="button"]:focus-visible { outline: none; }
    [part="button"]:focus-visible [part="swatch"] { ${focusRing} }
    [part="swatch"] {
      display: block; box-sizing: border-box; width: ${px(d.swatch)}; height: ${px(d.swatch)}; border-radius: ${px(d.swatchRadius)};
      border: 1px solid ${color(design.colors.swatch)}; forced-color-adjust: none;
    }
    /* No color: empty, struck through. */
    [part="swatch"].empty { background: linear-gradient(to top right, transparent calc(50% - 1px), ${color(design.colors.swatch)} 50%, transparent calc(50% + 1px)); }
  `, ...carbonColorPickerStyles(d.height)];
}

customElements.define('h5-field-color', H5FieldColor);
