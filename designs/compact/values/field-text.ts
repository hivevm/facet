import { css } from 'lit';
import design from './field-text.json';
import type { DesignEntry } from '../../../components/shared/design';
import { px } from '../../../components/shared/css';
import { color } from '../css';
import { icons } from '../icons';
import { compactFieldStyles, compactSideStyles } from '../field';

const d = design.sizes.default;

export const fieldText: DesignEntry = {
  icons: { clear: icons.close },
  styles: [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), css`

    .affix { flex: none; white-space: pre; cursor: text; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; color: ${color(design.colors.affix)}; }
    [part="prefix"] { padding-left: ${px(d.padding)}; }
    .with-leading > [part="prefix"] { padding-left: ${px(d.iconGap)}; }
    [part="prefix"] ~ .control { padding-left: ${px(d.affixGap)}; }
    [part="suffix"] { padding-right: ${px(d.padding)}; }
    .with-trailing > [part="suffix"] { padding-right: ${px(d.iconGap - (d.iconTarget - d.icon) / 2)}; }
    .control:has(~ [part="suffix"]) { padding-right: ${px(d.affixGap)}; }

    .below { display: flex; gap: ${px(d.iconGap)}; }
    [part="support"] { flex: 1; min-width: 0; }
    [part="counter"] { flex: none; }
  `],
};

