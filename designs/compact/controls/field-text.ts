import { css } from 'lit';
import design from './field-text.json';
import type { Entry } from '../../../components/shared/design';
import { fieldTextFrame } from '../../../components/controls/field-text/frame';
import { px } from '../../../components/shared/css';
import { color } from '../css';
import { iconRoles } from '../icon-roles';
import { compactFieldStyles, compactSideStyles } from '../field';
import { compactOptionListStyles } from '../option-list';

const d = design.sizes.default;

export const fieldText: Entry<'field-text'> = {
  icons: iconRoles('clear'),
  styles: [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), fieldTextFrame(d), css`

    .affix { color: ${color(design.colors.affix)}; }
    [part="prefix"] { padding-left: ${px(d.padding)}; }
    .with-leading > [part="prefix"] { padding-left: ${px(d.iconGap)}; }
    [part="prefix"] ~ .control { padding-left: ${px(d.affixGap)}; }
    [part="suffix"] { padding-right: ${px(d.padding)}; }
    .with-trailing > [part="suffix"] { padding-right: ${px(d.iconGap - (d.iconTarget - d.icon) / 2)}; }
    .control:has(~ [part="suffix"]) { padding-right: ${px(d.affixGap)}; }

    .below { gap: ${px(d.iconGap)}; }
    /* The suggestion in the color of the supporting text (CMP-text-completions-and-suggestion). */
    .control::placeholder { color: ${color(design.colors.supporting)}; opacity: 1; }
  `, compactOptionListStyles(d.height)],
};

