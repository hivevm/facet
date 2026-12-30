import { css } from 'lit';
import design from './select.json';
import type { DesignEntry } from '../../../components/shared/design';
import { selectFrame } from '../../../components/values/select/frame';
import { px } from '../../../components/shared/css';
import { iconRoles } from '../icon-roles';
import { color } from '../css';
import { compactFieldStyles } from '../field';
import { compactOptionListStyles } from '../option-list';

const d = design.sizes.default;

export const select: DesignEntry = {
  icons: iconRoles('expand', 'collapse'),
  styles: [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), selectFrame(d), css`
    .control { padding-right: ${px(d.iconGap)}; }
    /* A press on the label only moves the focus, as with a native select. */
    [part="label"] { pointer-events: none; }
    [part="icon"] { flex: none; margin-right: ${px(d.padding)}; fill: ${color(design.colors.icon)}; }
  `, compactOptionListStyles(d.height)],
};
