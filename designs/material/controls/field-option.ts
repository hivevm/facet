import { css } from 'lit';
import design from './field-option.json';
import type { Entry } from '../../../components/shared/design';
import { fieldOptionFrame } from '../../../components/controls/field-option/frame';
import { px, valueChipForced } from '../../../components/shared/css';
import { iconRoles } from '../icon-roles';
import { color } from '../css';
import { fieldStyles, sideStyles } from '../field';
import { optionListStyles } from '../option-list';

const d = design.sizes.default;

export const fieldOption: Entry<'field-option'> = {
  // Filled unless the page says else (DSGN-designs-share-one-interface §3).
  defaults: { variant: 'filled' },
  icons: iconRoles('expand', 'collapse', 'remove', 'clear'),
  styles: [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), fieldOptionFrame(d), css`
    [part="support"].empty { display: none; }

    /* With multiple: the spaces of the field and the input. */
    :host([multiple]) [part="field"] {
      padding: ${px(d.height - d.paddingBlock - d.lineHeight)} var(--end) ${px(d.paddingBlock)} calc(${px(d.padding)} + var(--leading));
    }
    :host([multiple]) .control { height: ${px(d.lineHeight)}; padding: 0; }
    [part="chip"] {
      padding: 0 2px 0 ${px(d.chipGap * 2)}; border: 1px solid ${color(design.colors.chip)}; color: ${color(design.colors.chipText)};
      font-size: 14px; line-height: 20px; font-weight: 500;
    }
    [part="chip"]:hover { background: color-mix(in srgb, ${color(design.colors.chipText)} 8%, transparent); }
    ${valueChipForced}
  `, optionListStyles(d.height)],
};
