import { css } from 'lit';
import design from './area-text.json';
import type { Entry } from '../../../components/shared/design';
import { px } from '../../../components/shared/css';
import { color } from '../css';
import { compactFieldStyles, compactSideStyles } from '../field';
import { compactOptionListStyles } from '../option-list';
import { iconRoles } from '../icon-roles';
import { areaTextFrame } from '../../../components/controls/area-text/frame';

const d = design.sizes.default;

export const areaText: Entry<'area-text'> = {
  icons: iconRoles('clear'),
  styles: [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), areaTextFrame(d), compactSideStyles(d, design.colors), css`
    /* The clear button stands beside the first line. */
    [part="field"] { align-items: flex-start; }
    .trailing { margin-top: ${px((d.lineHeight - d.iconTarget) / 2)}; }
    [part="field"] { padding: ${px(d.paddingBlock)} 0; }
    .below { gap: ${px(d.counterGap)}; }
    [part="counter"] { flex: none; }
    /* The suggestion in the color of the supporting text (CMP-text-completions-and-suggestion). */
    .control::placeholder { color: ${color(design.colors.supporting)}; opacity: 1; }
  `, compactOptionListStyles(d.height)],
};

