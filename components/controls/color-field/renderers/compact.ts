import { css } from 'lit';
import design from '../spec/design.compact.json';
import { ColorFieldElement } from '../element';
// The color picker of the same design, see the binding.
import '../../../pickers/color-picker/renderers/compact';
import { dropdown, px } from '../../../shared/css';
import { color, focusRing } from '../../../shared/compact/css';
import { compactFieldStyles } from '../../../shared/compact/field';

const d = design.sizes.default;
const { panel } = design.variants;
/** Space of the color button around the color. */
const around = (d.swatchTarget - d.swatch) / 2;


export class H5ColorField extends ColorFieldElement {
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

    [part="panel"] {
      ${dropdown} padding: 0;
      width: ${px(d.panelWidth)}; max-height: calc(50dvh - ${px(d.height / 2 + 4)});
      border-radius: ${px(d.radius)}; background: ${color(panel.container)}; color: ${color(panel.label)};
      box-shadow: inset 0 0 0 1px ${color(panel.outline)}, 0 4px 16px rgb(0 0 0 / .16);
      font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)};
    }
    /* The panel draws the container, with its corners. */
    [part="picker"] { inline-size: auto; }
    [part="picker"]::part(container) { background: transparent; }
    @media (forced-colors: active) { [part="panel"] { border: 1px solid CanvasText; } }
  `];
}

customElements.define('h5-color-field', H5ColorField);
