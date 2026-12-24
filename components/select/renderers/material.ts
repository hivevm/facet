import { css } from 'lit';
import design from '../spec/design.json';
import { SelectElement } from '../element';
import { color, dropdown, px } from '../../shared/css';
import { fieldStyles } from '../../shared/field';

const d = design.sizes.default;
const { menu } = design.variants;

export class H5Select extends SelectElement {
  declare variant: 'filled' | 'outlined';

  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), css`
    [part="field"] { anchor-name: --field; cursor: pointer; }
    /* No caret shows the focus here. */
    :host([variant="filled"]) .control:focus-visible { outline: 3px solid var(--md-sys-color-secondary); outline-offset: -3px; }
    .control { display: flex; align-items: center; padding-right: ${px(d.padding + d.icon + d.iconGap)}; user-select: none; }
    .control span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    [part="label"] { max-width: calc(100% - ${px(2 * d.padding + d.icon + d.iconGap)}); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    [part="icon"] {
      position: absolute; top: 50%; right: ${px(d.padding)}; width: ${px(d.icon)}; height: ${px(d.icon)};
      transform: translateY(-50%); pointer-events: none; fill: ${color(design.colors.label)};
    }
    .error [part="icon"] { fill: ${color(design.colors.error)}; }
    [part="support"].empty { display: none; }

    /* The height limit leaves enough room either below or above the field. */
    [part="menu"] {
      ${dropdown} padding: ${px(d.menuPadding)} 0;
      min-width: anchor-size(width); max-height: min(${px(d.menuMaxHeight)}, 50dvh - ${px(d.height / 2 + 4)});
      border-radius: ${px(d.radius)}; background: ${color(menu.container)}; color: ${color(menu.text)};
      box-shadow: 0 1px 2px rgb(0 0 0 / .3), 0 2px 6px 2px rgb(0 0 0 / .15);
      font-size: ${px(d.itemFontSize)}; font-weight: 500; text-align: left;
    }
    [part="option"], [part="group"] { display: flex; align-items: center; padding: 0 ${px(d.itemPadding)}; white-space: nowrap; }
    [part="option"] { position: relative; height: ${px(d.itemHeight)}; cursor: pointer; }
    [part="group"] { height: 32px; font-size: ${px(d.labelSize)}; color: var(--md-sys-color-on-surface-variant); }
    [part="option"][aria-selected="true"] { background: ${color(menu.selected)}; color: ${color(menu.selectedText)}; }
    [part="option"][aria-disabled="true"] { cursor: default; opacity: .38; }
    [part="option"]::after { content: ""; position: absolute; inset: 0; background: currentColor; opacity: 0; }
    [part="option"]:not([aria-disabled="true"]):hover::after { opacity: .08; }
    [part="option"].active::after { opacity: .1; }
    @media (forced-colors: active) {
      [part="menu"] { border: 1px solid CanvasText; }
      [part="option"].active { outline: 2px solid Highlight; outline-offset: -2px; }
    }
  `];
}

customElements.define('h5-select', H5Select);
