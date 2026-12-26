import { css } from 'lit';
import design from '../spec/design.json';
import { ColorFieldElement } from '../element';
import { dropdown, px } from '../../../shared/css';
import { color } from '../../../shared/material/css';
import { fieldStyles } from '../../../shared/material/field';

const d = design.sizes.default;
const { panel } = design.variants;

export class H5ColorField extends ColorFieldElement {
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
      border: 1px solid ${color(panel.outline)}; forced-color-adjust: none;
    }
    /* No color: empty, struck through. */
    [part="swatch"].empty { background: linear-gradient(to top right, transparent calc(50% - 1px), ${color(panel.outline)} 50%, transparent calc(50% + 1px)); }
    [part="support"].empty { display: none; }

    [part="panel"] {
      ${dropdown} padding: ${px(d.panelPadding)};
      width: ${px(d.panelWidth)}; max-height: calc(50dvh - ${px(d.height / 2 + 4)});
      border-radius: ${px(d.panelRadius)}; background: ${color(panel.container)}; color: ${color(panel.label)};
      box-shadow: 0 1px 2px rgb(0 0 0 / .3), 0 2px 6px 2px rgb(0 0 0 / .15); font-size: ${px(d.labelSize)};
    }
    .slider { display: flex; flex-wrap: wrap; justify-content: space-between; }
    [part="slider"] {
      appearance: none; box-sizing: border-box; width: 100%; height: ${px(d.handle)}; margin: 0; cursor: pointer; outline: none;
      background: var(--track) center / 100% ${px(d.track)} no-repeat; forced-color-adjust: none;
    }
    /* The handle has a gap to the track on both sides. */
    [part="slider"]::-webkit-slider-thumb {
      appearance: none; box-sizing: border-box; width: ${px(d.handleWidth + 2 * d.handleGap)}; height: ${px(d.handle)};
      border: solid ${color(panel.container)}; border-width: 0 ${px(d.handleGap)}; background: ${color(panel.handle)};
    }
    [part="slider"]::-moz-range-thumb {
      box-sizing: border-box; width: ${px(d.handleWidth + 2 * d.handleGap)}; height: ${px(d.handle)};
      border: solid ${color(panel.container)}; border-width: 0 ${px(d.handleGap)}; border-radius: 0; background: ${color(panel.handle)};
    }
    [part="slider"]:focus-visible { outline: 3px solid var(--md-sys-color-secondary); border-radius: 4px; }
    @media (forced-colors: active) { [part="panel"] { border: 1px solid CanvasText; } }
  `];
}

customElements.define('h5-color-field', H5ColorField);
