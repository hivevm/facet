import { css } from 'lit';
import design from '../spec/design.compact.json';
import { SelectElement } from '../element';
import { dropdown, px } from '../../shared/css';
import { color, tint } from '../../shared/compact';
import { compactFieldStyles } from '../../shared/compact-field';

const d = design.sizes.default;
const { menu } = design.variants;

export class H5CompactSelect extends SelectElement {
  declare variant: 'outlined';

  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), css`
    [part="field"] { anchor-name: --field; cursor: pointer; }
    .control { display: flex; align-items: center; padding-right: ${px(d.iconGap)}; user-select: none; }
    /* A press on the label only moves the focus, as with a native select. */
    [part="label"] { pointer-events: none; }
    [part="icon"] { flex: none; width: ${px(d.icon)}; height: ${px(d.icon)}; margin-right: ${px(d.padding)}; pointer-events: none; fill: ${color(design.colors.icon)}; }

    /* The height limit leaves enough room either below or above the field. */
    [part="menu"] {
      ${dropdown} padding: ${px(d.menuPadding)};
      min-width: anchor-size(width); max-height: min(${px(d.menuMaxHeight)}, 50dvh - ${px(d.height / 2 + 4)});
      border-radius: ${px(d.radius)}; background: ${color(menu.container)}; color: ${color(menu.text)};
      box-shadow: inset 0 0 0 1px ${color(menu.outline)}, 0 4px 16px rgb(0 0 0 / .16); font-size: ${px(d.itemFontSize)};
    }
    [part="option"], [part="group"] { display: flex; align-items: center; height: ${px(d.itemHeight)}; padding: 0 ${px(d.itemPadding)}; white-space: nowrap; }
    [part="option"] { border-radius: ${px(d.itemRadius)}; cursor: pointer; }
    [part="group"] { font-size: ${px(d.labelSize)}; font-weight: 500; color: ${color(menu.group)}; }
    /* Check mark of the selected option. The others keep its place free. */
    [part="option"]::after {
      content: ""; box-sizing: border-box; width: 6px; height: 11px; margin: -3px 3px 0 auto; border: solid; border-width: 0 2px 2px 0;
      transform: rotate(45deg); visibility: hidden;
    }
    [part="option"][aria-selected="true"]::after { visibility: visible; }
    [part="option"]:hover { background: ${tint('transparent', 6)}; }
    [part="option"].active { background: ${color(menu.active)}; }
    [part="option"][aria-disabled="true"] { cursor: default; opacity: .45; background: none; }
    @media (forced-colors: active) {
      [part="menu"] { border: 1px solid CanvasText; }
      [part="option"].active { outline: 2px solid Highlight; outline-offset: -2px; }
    }
  `];
}

customElements.define('h5-compact-select', H5CompactSelect);
