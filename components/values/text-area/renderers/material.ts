import { css } from 'lit';
import design from '../spec/design.json';
import { TextAreaElement } from '../element';
import { px } from '../../../shared/css';
import { color } from '../../../shared/material/css';
import { fieldStyles, sideStyles } from '../../../shared/material/field';
import { icons } from '../../../shared/material/icons';
import { textAreaFrame } from '../frame';

const d = design.sizes.default;

export class H5TextArea extends TextAreaElement {
  protected readonly clearIcon = icons.cancel;
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), textAreaFrame(d), sideStyles(d, design.colors), css`
    /* The clear button stands beside the first line. */
    [part="field"] { align-items: flex-start; }
    .trailing { margin-top: ${px((d.lineHeight - d.iconTarget) / 2)}; }
    /* The label keeps its place while the text scrolls below it. */
    [part="field"] { padding: ${px(d.paddingBlock + d.labelLineHeight)} 0 ${px(d.paddingBlock)}; }
    [part="label"] { top: ${px(d.height / 2)}; max-width: calc(100% - ${px(d.padding)} - var(--end)); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    [part="counter"] {
      flex: none; padding: ${px(d.supportGap)} ${px(d.padding)} 0 0;
      font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(design.colors.supporting)};
    }
    [part="counter"].error { color: ${color(design.colors.error)}; }
  `];
}

customElements.define('h5-text-area', H5TextArea);
