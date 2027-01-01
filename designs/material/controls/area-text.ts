import { css } from 'lit';
import design from './area-text.json';
import type { Entry } from '../../../components/shared/design';
import { px } from '../../../components/shared/css';
import { color } from '../css';
import { fieldStyles, sideStyles } from '../field';
import { optionListStyles } from '../option-list';
import { iconRoles } from '../icon-roles';
import { areaTextFrame } from '../../../components/controls/area-text/frame';

const d = design.sizes.default;

export const areaText: Entry<'area-text'> = {
  // Filled unless the page says else (DSGN-designs-share-one-interface §3).
  defaults: { variant: 'filled' },
  icons: iconRoles('clear'),
  styles: [fieldStyles(d, design.variants, design.colors), areaTextFrame(d), sideStyles(d, design.colors), css`
    /* The clear button stands beside the first line. */
    [part="field"] { align-items: flex-start; }
    .trailing { margin-top: ${px((d.lineHeight - d.iconTarget) / 2)}; }
    /* The label keeps its place while the text scrolls below it. */
    [part="field"] { padding: ${px(d.paddingBlock + d.labelLineHeight)} 0 ${px(d.paddingBlock)}; }
    [part="field"]:has([part="label"]:empty) { padding-top: ${px((d.height - d.lineHeight) / 2)}; }
    [part="label"] { top: ${px(d.height / 2)}; max-width: calc(100% - ${px(d.padding)} - var(--end)); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    [part="counter"] {
      flex: none; padding: ${px(d.supportGap)} ${px(d.padding)} 0 0;
      font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(design.colors.supporting)};
    }
    [part="counter"].error { color: ${color(design.colors.error)}; }
    /* The suggestion in the color of the supporting text (CMP-text-completions-and-suggestion). */
    .control::placeholder { color: ${color(design.colors.supporting)}; opacity: 1; }
  `, optionListStyles(d.height)],
};

