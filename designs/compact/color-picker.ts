import { css, unsafeCSS } from 'lit';
import { dropdown, px } from '../../components/shared/css';
import { color, focusRing, tint } from './css';
import { compactPickerActions } from './panel';
import type { ColorPickerLook } from '../../components/shared/pickers/color-picker/view';
import design from './pickers/color-picker.json';

const d = design.sizes.default;
const c = design.variants.picker;

/*
 * The browsers name the parts of a slider differently, and one unknown name makes a whole rule
 * invalid.
 */
const track = `box-sizing: border-box; height: ${px(d.track)}; border-radius: ${px(d.track / 2)}; background: var(--track);
  box-shadow: inset 0 0 0 1px ${color(c.outline)};`;
const thumb = `appearance: none; box-sizing: border-box; width: ${px(d.handle)}; height: ${px(d.handle)}; border: 2px solid ${color(c.handleOutline)};
  border-radius: 50%; background: ${color(c.handle)};`;
const parts = [['-webkit-slider-runnable-track', '-webkit-slider-thumb'], ['-moz-range-track', '-moz-range-thumb']].map(([line, handle]) => `
  [part="slider"]::${line} { ${track} }
  [part="slider"]::${handle} { ${thumb} }
  [part="slider"]:focus-visible::${handle} { ${focusRing} }`).join('');

/**
 * Compact look of the color picker (shared/pickers/color-picker/view.ts) in the panel beside the
 * color field. Sizes and colors: its specification. fieldHeight: the panel takes at most half of
 * the window beside the field.
 */
export const compactColorPickerStyles = (fieldHeight: number) => [css`
  [part="panel"] {
    ${dropdown} padding: 0;
    width: ${px(d.panelWidth)}; max-height: calc(50dvh - ${px(fieldHeight / 2 + 4)});
    border-radius: ${px(d.panelRadius)}; background: ${color(c.container)}; color: ${color(c.label)};
    box-shadow: inset 0 0 0 1px ${color(c.outline)}, 0 4px 16px rgb(0 0 0 / .16);
    font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)};
  }
  @media (forced-colors: active) { [part="panel"] { border: 1px solid CanvasText; } }
  [part="picker"] { box-sizing: border-box; padding: ${px(d.padding)}; color: ${color(c.label)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; }
  [part="picker"].disabled { opacity: .45; }
  [part="models"] { display: flex; padding: ${px(d.modelInset)}; margin-bottom: ${px(d.modelGap)}; border-radius: ${px(d.modelRadius)}; background: ${color(c.models)}; }
  [part~="model"] {
    flex: 1; box-sizing: border-box; height: ${px(d.modelHeight - 2 * d.modelInset)}; margin: 0; padding: 0; border: 0; border-radius: ${px(d.modelRadius - d.modelInset)};
    background: transparent; color: inherit; font: inherit; font-size: ${px(d.modelSize)}; font-weight: 500; cursor: pointer;
  }
  [part~="model"]:not(:disabled, [part~="current"]):hover { background: ${tint('transparent', 6)}; }
  [part~="model"][part~="current"] { background: ${color(c.modelCurrent)}; box-shadow: 0 1px 2px rgb(0 0 0 / .16); }
  [part~="model"]:focus-visible { ${focusRing} }
  .slider { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; }
  .number { display: flex; align-items: center; gap: 4px; }
  [part="number"] {
    box-sizing: border-box; width: ${px(d.numberWidth)}; height: ${px(d.numberHeight)}; margin: 0; padding: 0 4px; border: 0; border-radius: ${px(d.numberRadius)};
    box-shadow: inset 0 0 0 1px ${color(c.numberOutline)}; background: transparent; color: ${color(c.number)}; font: inherit; text-align: end; outline: none; -moz-appearance: textfield;
  }
  [part="number"]::-webkit-inner-spin-button { margin: 0; }
  [part="number"]:focus { box-shadow: inset 0 0 0 2px ${color(c.numberFocus)}; }
  [part="footer"] { display: flex; align-items: center; gap: ${px(d.footerGap)}; margin-top: ${px(d.footerGap)}; }
  [part="preview"] { flex: none; box-sizing: border-box; width: ${px(d.preview)}; height: ${px(d.preview)}; border-radius: ${px(d.previewRadius)}; border: 1px solid ${color(c.outline)}; forced-color-adjust: none; }
  [part="preview"].empty { background: linear-gradient(to top right, transparent calc(50% - 1px), ${color(c.outline)} 50%, transparent calc(50% + 1px)); }
  [part="hex"] { font-variant-numeric: tabular-nums; }
  [part="actions"] { display: flex; align-items: center; gap: 8px; margin-left: auto; }
  @media (forced-colors: active) { [part~="model"][part~="current"] { outline: 2px solid Highlight; outline-offset: -2px; } }
  .slider + .slider { margin-top: ${px(d.sliderGap)}; }
  [part="slider"] {
    appearance: none; width: 100%; height: ${px(d.sliderHeight)}; margin: 0; background: none; cursor: pointer; outline: none; forced-color-adjust: none;
  }
  [part="slider"]::-webkit-slider-thumb { margin-top: ${px((d.track - d.handle) / 2)}; }
`, unsafeCSS(parts)];

/** Cancel and OK: the color is a draft until OK. */
export const compactColorPicker: ColorPickerLook = { actions: (m, cancel, confirm, canConfirm) => compactPickerActions(m, cancel, confirm, canConfirm) };
