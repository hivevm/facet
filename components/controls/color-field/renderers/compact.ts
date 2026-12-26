import { css, unsafeCSS } from 'lit';
import design from '../spec/design.compact.json';
import { ColorFieldElement } from '../element';
import { dropdown, px } from '../../../shared/css';
import { color, focusRing } from '../../../shared/compact/css';
import { compactFieldStyles } from '../../../shared/compact/field';

const d = design.sizes.default;
const { panel } = design.variants;
/** Space of the color button around the color. */
const around = (d.swatchTarget - d.swatch) / 2;

/** The browsers name the parts of a slider differently, and one unknown name makes a whole rule invalid. */
const track = css`box-sizing: border-box; height: ${px(d.track)}; border-radius: ${px(d.track / 2)}; background: var(--track);
  box-shadow: inset 0 0 0 1px ${color(panel.outline)};`;
const thumb = css`appearance: none; box-sizing: border-box; width: ${px(d.handle)}; height: ${px(d.handle)}; border: 2px solid ${color(panel.handleOutline)};
  border-radius: 50%; background: ${color(panel.handle)};`;
const parts = [['-webkit-slider-runnable-track', '-webkit-slider-thumb'], ['-moz-range-track', '-moz-range-thumb']].map(([line, handle]) => `
  [part="slider"]::${line} { ${track} }
  [part="slider"]::${handle} { ${thumb} }
  [part="slider"]:focus-visible::${handle} { ${focusRing} }`).join('');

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
      ${dropdown} padding: ${px(d.panelPadding)};
      width: ${px(d.panelWidth)}; max-height: calc(50dvh - ${px(d.height / 2 + 4)});
      border-radius: ${px(d.radius)}; background: ${color(panel.container)}; color: ${color(panel.label)};
      box-shadow: inset 0 0 0 1px ${color(panel.outline)}, 0 4px 16px rgb(0 0 0 / .16);
      font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)};
    }
    .slider { display: flex; flex-wrap: wrap; justify-content: space-between; }
    .slider + .slider { margin-top: ${px(d.sliderGap)}; }
    [part="slider"] {
      appearance: none; width: 100%; height: ${px(d.sliderHeight)}; margin: 0; background: none; cursor: pointer; outline: none; forced-color-adjust: none;
    }
    [part="slider"]::-webkit-slider-thumb { margin-top: ${px((d.track - d.handle) / 2)}; }
    @media (forced-colors: active) { [part="panel"] { border: 1px solid CanvasText; } }
  `, unsafeCSS(parts)];
}

customElements.define('h5-color-field', H5ColorField);
