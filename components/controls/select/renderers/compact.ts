import { css } from 'lit';
import design from '../spec/design.compact.json';
import { SelectElement } from '../element';
// The option list of the same design, see the binding.
import '../../../pickers/option-list/renderers/compact';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/compact/icons';
import { color } from '../../../shared/compact/css';
import { compactFieldStyles } from '../../../shared/compact/field';
import { compactMenuStyles } from '../../../shared/compact/menu';

const d = design.sizes.default;
const { menu } = design.variants;

export class H5Select extends SelectElement {
  protected readonly icons = { expand: icons.arrowDown, collapse: icons.arrowUp };
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), css`
    [part="field"] { anchor-name: --field; cursor: pointer; }
    .control { display: flex; align-items: center; padding-right: ${px(d.iconGap)}; user-select: none; }
    /* A press on the label only moves the focus, as with a native select. */
    [part="label"] { pointer-events: none; }
    [part="icon"] { flex: none; width: ${px(d.icon)}; height: ${px(d.icon)}; margin-right: ${px(d.padding)}; pointer-events: none; fill: ${color(design.colors.icon)}; }
  `, compactMenuStyles(d, menu), css`
    /* The height limit leaves enough room either below or above the field. */
    [part="menu"] { min-width: anchor-size(width); max-height: min(${px(d.menuMaxHeight)}, 50dvh - ${px(d.height / 2 + 4)}); }
    /* Check mark of the selected option. The others keep its place free. */
    [part="option"]::after {
      content: ""; box-sizing: border-box; width: 6px; height: 11px; margin: -3px 3px 0 auto; border: solid; border-width: 0 2px 2px 0;
      transform: rotate(45deg); visibility: hidden;
    }
    [part="option"][aria-selected="true"]::after { visibility: visible; }
    [part="option"].active { background: ${color(menu.active)}; }
    @media (forced-colors: active) { [part="option"].active { outline: 2px solid Highlight; outline-offset: -2px; } }
  `];
}

customElements.define('h5-select', H5Select);
