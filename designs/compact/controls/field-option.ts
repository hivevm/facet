import { css } from 'lit';
import design from './field-option.json';
import type { Entry } from '../../../components/shared/design';
import { fieldOptionFrame } from '../../../components/controls/field-option/frame';
import { px, valueChipForced } from '../../../components/shared/css';
import { iconRoles } from '../icon-roles';
import { color } from '../css';
import { compactFieldStyles, compactSideStyles } from '../field';
import { compactOptionListStyles } from '../option-list';

const d = design.sizes.default;

export const fieldOption: Entry<'field-option'> = {
  icons: iconRoles('expand', 'collapse', 'remove', 'clear'),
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
    ${valueChipForced}
  `, compactOptionListStyles(d.height)],
};
