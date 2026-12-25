import { css } from 'lit';
import design from '../spec/design.json';
import { TimeFieldElement } from '../element';
import { color, px } from '../../shared/css';
import { fieldStyles } from '../../shared/field';
import { menuStyles } from '../../shared/menu';
import { pickerFieldStyles } from '../../shared/picker-field';

const d = design.sizes.default;
const { menu } = design.variants;

export class H5TimeField extends TimeFieldElement {
  declare variant: 'filled' | 'outlined';

  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), pickerFieldStyles(d, design.colors), menuStyles(d, menu), css`
    /* The height limit leaves enough room either below or above the field. */
    [part="menu"] { min-width: anchor-size(width); max-height: min(${px(d.menuMaxHeight)}, 50dvh - ${px(d.height / 2 + 4)}); }
    [part="option"][aria-selected="true"] { background: ${color(menu.selected)}; color: ${color(menu.selectedText)}; }
    [part="option"].active::after { opacity: .1; }
    @media (forced-colors: active) { [part="option"].active { outline: 2px solid Highlight; outline-offset: -2px; } }
  `];
}

customElements.define('h5-time-field', H5TimeField);
