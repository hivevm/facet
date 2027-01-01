import { css } from 'lit';
import design from './area-chip.json';
import chipDesign from '../controls/chip.json';
import type { Entry } from '../../../components/shared/design';
import { areaChipFrame } from '../../../components/controls/area-chip/frame';
import { px } from '../../../components/shared/css';
import { iconRoles } from '../icon-roles';
import { compactFieldStyles, compactSideStyles } from '../field';
import { compactOptionListStyles } from '../option-list';

const d = design.sizes.default;
/** Height of a chip of this design, and the room above and below the line of chips and input. */
const chip = chipDesign.sizes.default.height, top = (d.height - chip) / 2, bottom = (d.height - chip) / 2;

export const areaChip: Entry<'area-chip'> = {
  icons: iconRoles('expand', 'collapse', 'remove', 'clear'),
  styles: [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), areaChipFrame({ ...d, chip, top, bottom }), css`
    [part="field"] { padding: ${px(top)} var(--end) ${px(bottom)} calc(${px((d.height - chip) / 2)} + var(--leading)); }
    :host [part="field"] > .control { padding: 0 0 0 ${px(d.padding - (d.height - chip) / 2)}; }
  `, compactOptionListStyles(d.height)],
};
