import { css } from 'lit';
import design from '../spec/design.compact.json';
import { TextAreaElement } from '../element';
import { px } from '../../shared/css';
import { compactFieldStyles } from '../../shared/compact-field';
import { textAreaFrame } from '../frame';

const d = design.sizes.default;

export class H5CompactTextArea extends TextAreaElement {
  declare variant: keyof typeof design.variants;

  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), textAreaFrame(d), css`
    [part="field"] { padding: ${px(d.paddingBlock)} 0; }
    .below { gap: ${px(d.counterGap)}; }
    [part="counter"] { flex: none; }
  `];
}

customElements.define('h5-compact-text-area', H5CompactTextArea);
