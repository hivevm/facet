import { css } from 'lit';
import design from '../spec/design.compact.json';
import { TimeFieldElement } from '../element';
import { px } from '../../shared/css';
import { color } from '../../shared/compact';
import { compactFieldStyles } from '../../shared/compact-field';
import { compactMenuStyles } from '../../shared/compact-menu';
import { compactPickerFieldStyles } from '../../shared/compact-picker-field';

const d = design.sizes.default;
const { menu } = design.variants;

export class H5CompactTimeField extends TimeFieldElement {
  declare variant: 'outlined';

  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactPickerFieldStyles(d, design.colors), compactMenuStyles(d, menu), css`
    /* The height limit leaves enough room either below or above the field. */
    [part="menu"] { min-width: anchor-size(width); max-height: min(${px(d.menuMaxHeight)}, 50dvh - ${px(d.height / 2 + 4)}); }
    [part="option"][aria-selected="true"] { font-weight: 600; }
    [part="option"].active { background: ${color(menu.active)}; }
    @media (forced-colors: active) { [part="option"].active { outline: 2px solid Highlight; outline-offset: -2px; } }
  `];
}

customElements.define('h5-compact-time-field', H5CompactTimeField);
