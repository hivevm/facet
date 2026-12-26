import { css } from 'lit';
import design from '../spec/design.compact.json';
import { ColorFieldElement } from '../element';
import { px } from '../../../shared/css';
import { color, focusRing } from '../../../shared/compact/css';
import { compactFieldStyles } from '../../../shared/compact/field';
import { compactColorPicker, compactColorPickerStyles } from '../../../shared/compact/color-picker';

const d = design.sizes.default;
/** Space of the color button around the color. */
const around = (d.swatchTarget - d.swatch) / 2;


export class H5ColorField extends ColorFieldElement {
  protected readonly colorPicker = compactColorPicker;
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), css`
    [part="field"] { anchor-name: --field; }
    [part="input"] { padding-right: ${px(d.swatchGap - around)}; }
    [part="button"] {
      flex: none; box-sizing: border-box; width: ${px(d.swatchTarget)}; height: ${px(d.swatchTarget)}; margin: 0 ${px(d.padding - around)} 0 0; padding: ${px(around)};
      border: 0; border-radius: ${px(d.swatchRadius)}; background: transparent; cursor: pointer;
    }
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

customElements.define('h5-color-field', H5ColorField);
