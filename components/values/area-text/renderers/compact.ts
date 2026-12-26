import { css } from 'lit';
import design from '../spec/design.compact.json';
import { AreaTextElement } from '../element';
import { px } from '../../../shared/css';
import { compactFieldStyles, compactSideStyles } from '../../../shared/compact/field';
import { icons } from '../../../shared/compact/icons';
import { areaTextFrame } from '../frame';

const d = design.sizes.default;

export class H5AreaText extends AreaTextElement {
  protected readonly clearIcon = icons.close;
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), areaTextFrame(d), compactSideStyles(d, design.colors), css`
    /* The clear button stands beside the first line. */
    [part="field"] { align-items: flex-start; }
    .trailing { margin-top: ${px((d.lineHeight - d.iconTarget) / 2)}; }
    [part="field"] { padding: ${px(d.paddingBlock)} 0; }
    .below { gap: ${px(d.counterGap)}; }
    [part="counter"] { flex: none; }
  `];
}

customElements.define('h5-area-text', H5AreaText);
