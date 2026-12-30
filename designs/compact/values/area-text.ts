import { css } from 'lit';
import design from './area-text.json';
import type { Entry } from '../../../components/shared/design';
import { px } from '../../../components/shared/css';
import { compactFieldStyles, compactSideStyles } from '../field';
import { iconRoles } from '../icon-roles';
import { areaTextFrame } from '../../../components/values/area-text/frame';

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
  `],
};

