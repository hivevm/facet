import { css } from 'lit';
import design from '../spec/design.json';
import { TextAreaElement } from '../element';
import { px } from '../../../shared/css';
import { color } from '../../../shared/material/css';
import { fieldStyles } from '../../../shared/material/field';
import { textAreaFrame } from '../frame';

const d = design.sizes.default;

export class H5TextArea extends TextAreaElement {
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), textAreaFrame(d), css`
    /* The label keeps its place while the text scrolls below it. */
    [part="field"] { padding: ${px(d.paddingBlock + d.labelLineHeight)} 0 ${px(d.paddingBlock)}; }
    [part="label"] { top: ${px(d.height / 2)}; max-width: calc(100% - ${px(2 * d.padding)}); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    [part="counter"] {
      flex: none; padding: ${px(d.supportGap)} ${px(d.padding)} 0 0;
      font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(design.colors.supporting)};
    }
    [part="counter"].error { color: ${color(design.colors.error)}; }
  `];
}

customElements.define('h5-text-area', H5TextArea);
