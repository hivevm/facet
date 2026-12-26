import { css } from 'lit';
import design from '../spec/design.json';
import { ColorFieldElement } from '../element';
import { px } from '../../../shared/css';
import { color } from '../../../shared/material/css';
import { fieldStyles } from '../../../shared/material/field';
import { colorPicker, colorPickerStyles } from '../../../shared/material/color-picker';

const d = design.sizes.default;

export class H5ColorField extends ColorFieldElement {
  protected readonly colorPicker = colorPicker;
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), css`
    [part="field"] { anchor-name: --field; }
    [part="input"] { padding-right: ${px(d.padding + d.swatch + d.swatchGap)}; }
    [part="label"] { max-width: calc(100% - ${px(2 * d.padding + d.swatch + d.swatchGap)}); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    [part="button"] {
      position: absolute; top: 50%; right: ${px(d.padding - (d.swatchTarget - d.swatch) / 2)}; transform: translateY(-50%); box-sizing: border-box;
      width: ${px(d.swatchTarget)}; height: ${px(d.swatchTarget)}; margin: 0; padding: ${px((d.swatchTarget - d.swatch) / 2)};
      border: 0; border-radius: 50%; background: transparent; cursor: pointer;
    }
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

customElements.define('h5-color-field', H5ColorField);
