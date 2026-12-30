import { css } from 'lit';
import design from './area-text.json';
import type { DesignEntry } from '../../../components/shared/design';
import { px } from '../../../components/shared/css';
import { carbonFieldStyles, carbonSideStyles } from '../field';
import { icons } from '../icons';
import { areaTextFrame } from '../../../components/values/area-text/frame';

const d = design.sizes.default;

export const areaText: DesignEntry = {
  icons: { clear: icons.close },
  styles: [carbonFieldStyles(d, { ...design.colors, ...design.variants.outlined }), areaTextFrame(d), carbonSideStyles(d, design.colors), css`
    /* The clear button stands beside the first line. */
    [part="field"] { align-items: flex-start; }
    .trailing { margin-top: ${px((d.lineHeight - d.iconTarget) / 2)}; }
    [part="field"] { padding: ${px(d.paddingBlock)} 0; }
    .below { gap: ${px(d.counterGap)}; }
    [part="counter"] { flex: none; }
  `],
};

