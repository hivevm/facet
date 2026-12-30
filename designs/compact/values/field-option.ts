import { css } from 'lit';
import design from './field-option.json';
import type { DesignEntry } from '../../../components/shared/design';
import { fieldOptionFrame } from '../../../components/values/field-option/frame';
import { px } from '../../../components/shared/css';
import { icons } from '../icons';
import { color } from '../css';
import { compactFieldStyles, compactSideStyles } from '../field';
import { compactOptionListStyles } from '../option-list';

const d = design.sizes.default;

export const fieldOption: DesignEntry = {
  icons: { expand: icons.arrowDown, collapse: icons.arrowUp, remove: icons.close, clear: icons.close },
  styles: [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), fieldOptionFrame(d), css`
    /* With multiple: the spaces of the field and the input. */
    :host([multiple]) [part="field"] {
      padding: ${px((d.height - d.chipHeight) / 2)} var(--end) ${px((d.height - d.chipHeight) / 2)} calc(${px((d.height - d.chipHeight) / 2)} + var(--leading));
    }
    :host([multiple]) .control { height: ${px(d.chipHeight)}; padding: 0 0 0 ${px(d.padding - (d.height - d.chipHeight) / 2)}; }
    [part="chip"] {
      padding: 0 2px 0 6px; background: ${color(design.colors.chip)}; color: ${color(design.colors.chipText)}; font-size: 12px; line-height: 16px;
    }
    [part="chip"]:hover { background: color-mix(in srgb, ${color(design.colors.chipText)} 10%, ${color(design.colors.chip)}); }
    @media (forced-colors: active) { [part="chip"] { outline: 1px solid CanvasText; } }
  `, compactOptionListStyles(d.height)],
};
