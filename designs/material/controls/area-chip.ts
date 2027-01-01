import { css } from 'lit';
import design from './area-chip.json';
import chipDesign from '../controls/chip.json';
import type { Entry } from '../../../components/shared/design';
import { areaChipFrame } from '../../../components/controls/area-chip/frame';
import { px } from '../../../components/shared/css';
import { iconRoles } from '../icon-roles';
import { fieldStyles, sideStyles } from '../field';
import { optionListStyles } from '../option-list';

const d = design.sizes.default;
/** Height of a chip of this design, and the room above and below the line of chips and input. */
const chip = chipDesign.sizes.default.height, top = d.height - d.paddingBlock - d.lineHeight, bottom = d.paddingBlock;

export const areaChip: Entry<'area-chip'> = {
  // Filled unless the page says else (DSGN-designs-share-one-interface §3).
  defaults: { variant: 'filled' },
  icons: iconRoles('expand', 'collapse', 'remove', 'clear'),
  styles: [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), areaChipFrame({ ...d, chip, top, bottom }), css`
    [part="field"] { padding: ${px(top)} var(--end) ${px(bottom)} calc(${px(d.padding)} + var(--leading)); }
    :host [part="field"] > .control { padding: 0 0 0 ${px(0)}; }
    /* Without a value, the label stands on the first line, also when the field has grown. */
    [part="label"] { top: ${px(top + chip / 2)}; }
    [part="support"].empty { display: none; }
  `, optionListStyles(d.height)],
};
