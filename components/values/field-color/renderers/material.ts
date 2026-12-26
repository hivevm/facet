import { css } from 'lit';
import design from '../spec/design.json';
import { FieldColorElement } from '../element';
import { px } from '../../../shared/css';
import { color } from '../../../shared/material/css';
import { icons } from '../../../shared/material/icons';
import { fieldStyles, sideStyles } from '../../../shared/material/field';
import { colorPicker, colorPickerStyles } from '../../../shared/material/color-picker';

const d = design.sizes.default;

export class H5FieldColor extends FieldColorElement {
  protected readonly colorPicker = colorPicker;
  protected readonly clearIcon = icons.cancel;
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), css`
    [part="field"] { anchor-name: --field; }
    /* The color button: the swatch instead of an icon, with the focus ring around it. */
    [part="button"] { padding: ${px((d.iconTarget - d.swatch) / 2)}; }
    [part="button"]:focus-visible { outline: none; }
    [part="button"]:focus-visible [part="swatch"] { outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }
    [part="swatch"] {
      display: block; box-sizing: border-box; width: ${px(d.swatch)}; height: ${px(d.swatch)}; border-radius: 50%;
      border: 1px solid ${color(design.colors.swatch)}; forced-color-adjust: none;
    }
    /* No color: empty, struck through. */
    [part="swatch"].empty { background: linear-gradient(to top right, transparent calc(50% - 1px), ${color(design.colors.swatch)} 50%, transparent calc(50% + 1px)); }
    [part="support"].empty { display: none; }
  `, colorPickerStyles(d.height)];
}

customElements.define('h5-field-color', H5FieldColor);
