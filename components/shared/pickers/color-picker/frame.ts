import { css } from 'lit';

/**
 * The color picker without a design (ARCH-framework-and-designs §5): the models as native buttons,
 * the current one bold and underlined; native sliders and numbers; the color framed, struck through
 * while there is none.
 */
export const colorPickerHeadless = css`
  [part="picker"] { display: flex; flex-direction: column; gap: 4px; width: 280px; }
  [part="picker"].disabled { color: GrayText; }
  [part="models"] { display: flex; }
  [part~="model"] { flex: 1; min-height: 24px; margin: 0; font: inherit; }
  [part~="model"][part~="current"] { font-weight: bold; text-decoration: underline; }
  .slider { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; }
  .number { display: flex; align-items: center; gap: 4px; }
  [part="number"] { box-sizing: border-box; width: 4em; min-height: 24px; font: inherit; }
  [part="slider"] { width: 100%; min-height: 24px; margin: 0; }
  [part="footer"] { display: flex; align-items: center; gap: 8px; }
  [part="preview"] { flex: none; box-sizing: border-box; width: 24px; height: 24px; border: 1px solid currentColor; forced-color-adjust: none; }
  [part="preview"].empty { background: linear-gradient(to top right, transparent calc(50% - 1px), currentColor 50%, transparent calc(50% + 1px)); }
  [part="footer"] [part="actions"] { margin: 0 0 0 auto; }
`;
