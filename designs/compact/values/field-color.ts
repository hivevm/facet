import { css } from 'lit';
import design from './field-color.json';
import { FieldColorElement } from '../../../components/values/field-color/element';
import { px } from '../../../components/shared/css';
import { color, focusRing } from '../css';
import { icons } from '../icons';
import { compactFieldStyles, compactSideStyles } from '../field';
import { compactColorPicker, compactColorPickerStyles } from '../color-picker';

const d = design.sizes.default;

export class H5FieldColor extends FieldColorElement {
  protected readonly colorPicker = compactColorPicker;
  protected readonly clearIcon = icons.close;
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), css`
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
  `, ...compactColorPickerStyles(d.height)];
}

customElements.define('h5-field-color', H5FieldColor);
