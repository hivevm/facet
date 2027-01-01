import { css } from 'lit';
import design from './field-text.json';
import type { Entry } from '../../../components/shared/design';
import { fieldTextFrame } from '../../../components/controls/field-text/frame';
import { px } from '../../../components/shared/css';
import { color } from '../css';
import { iconRoles } from '../icon-roles';
import { fieldStyles, sideStyles } from '../field';
import { optionListStyles } from '../option-list';

const d = design.sizes.default;

export const fieldText: Entry<'field-text'> = {
  // Filled unless the page says else (DSGN-designs-share-one-interface §3).
  defaults: { variant: 'filled' },
  icons: iconRoles('clear'),
  styles: [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), fieldTextFrame(d), css`
    /* Without a value, the label is in their place. */
    .affix {
      visibility: hidden; padding: ${px(d.height - d.paddingBlock - d.lineHeight)} 0 ${px(d.paddingBlock)}; color: ${color(design.colors.affix)};
    }
    [part="field"]:is(:focus-within, .populated) .affix { visibility: visible; }
    [part="prefix"] { padding-left: ${px(d.padding)}; }
    .with-leading > [part="prefix"] { padding-left: ${px(d.iconGap)}; }
    [part="prefix"] ~ .control { padding-left: ${px(d.affixGap)}; }
    [part="suffix"] { padding-right: ${px(d.padding)}; }
    .with-trailing > [part="suffix"] { padding-right: ${px(d.iconGap - (d.iconTarget - d.icon) / 2)}; }
    .control:has(~ [part="suffix"]) { padding-right: ${px(d.affixGap)}; }

    [part="counter"] {
      padding: ${px(d.supportGap)} ${px(d.padding)} 0 0; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(design.colors.supporting)};
    }
    [part="counter"].error { color: ${color(design.colors.error)}; }
    /* The suggestion in the color of the supporting text (CMP-text-completions-and-suggestion). */
    .control::placeholder { color: ${color(design.colors.supporting)}; opacity: 1; }
  `, optionListStyles(d.height)],
};

