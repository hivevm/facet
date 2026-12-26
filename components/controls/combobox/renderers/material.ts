import { css } from 'lit';
import design from '../spec/design.json';
import { ComboboxElement } from '../element';
// The option list of the same design, see the binding.
import '../../../pickers/option-list/renderers/material';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { color } from '../../../shared/material/css';
import { fieldStyles } from '../../../shared/material/field';
import { menuStyles } from '../../../shared/material/menu';

const d = design.sizes.default;
const { menu } = design.variants;

export class H5Combobox extends ComboboxElement {
  protected readonly icons = { expand: icons.arrowDown, collapse: icons.arrowUp, remove: icons.close };
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), css`
    [part="field"] { anchor-name: --field; }
    .control { padding-right: ${px(d.padding + d.icon + d.iconGap)}; text-overflow: ellipsis; }
    [part="label"] { max-width: calc(100% - ${px(2 * d.padding + d.icon + d.iconGap)}); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    [part="button"] {
      position: absolute; top: 50%; right: ${px(d.padding)}; width: ${px(d.icon)}; height: ${px(d.icon)};
      transform: translateY(-50%); cursor: pointer;
    }
    [part="icon"] { display: block; width: 100%; height: 100%; fill: ${color(design.colors.label)}; }
    .error [part="icon"] { fill: ${color(design.colors.error)}; }
    [part="support"].empty { display: none; }

    /* With multiple, the chosen values and the input share the lines of the field, which grows with them. */
    :host([multiple]) [part="field"] {
      display: flex; flex-wrap: wrap; align-items: center; gap: ${px(d.chipGap)}; box-sizing: border-box; height: auto; min-height: ${px(d.height)};
      padding: ${px(d.height - d.paddingBlock - d.lineHeight)} ${px(d.padding + d.icon + d.iconGap)} ${px(d.paddingBlock)} ${px(d.padding)};
    }
    :host([multiple]) .control { flex: 1 1 64px; width: auto; min-width: 64px; height: ${px(d.lineHeight)}; padding: 0; }
    [part="chips"] { display: contents; }
    [part="chip"] {
      display: inline-flex; align-items: center; gap: 2px; box-sizing: border-box; max-width: 100%; height: ${px(d.chipHeight)}; padding: 0 2px 0 ${px(d.chipGap * 2)};
      border: 1px solid ${color(design.colors.chip)}; border-radius: ${px(d.chipRadius)}; color: ${color(design.colors.chipText)};
      font-size: 14px; line-height: 20px; font-weight: 500; cursor: pointer;
    }
    [part="chip"]:hover { background: color-mix(in srgb, ${color(design.colors.chipText)} 8%, transparent); }
    [part="chip-label"] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    [part="remove"] { flex: none; width: ${px(d.chipIcon)}; height: ${px(d.chipIcon)}; fill: currentColor; }
    @media (forced-colors: active) { [part="chip"] { border-color: CanvasText; } }
  `, menuStyles(d, menu), css`
    /* The height limit leaves enough room either below or above the field. */
    [part="menu"] { min-width: anchor-size(width); max-height: min(${px(d.menuMaxHeight)}, 50dvh - ${px(d.height / 2 + 4)}); }
    [part="option"][aria-selected="true"] { background: ${color(menu.selected)}; color: ${color(menu.selectedText)}; }
    [part="option"].active::after { opacity: .1; }
    @media (forced-colors: active) { [part="option"].active { outline: 2px solid Highlight; outline-offset: -2px; } }
  `];
}

customElements.define('h5-combobox', H5Combobox);
