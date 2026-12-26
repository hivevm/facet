import { css } from 'lit';
import design from '../spec/design.compact.json';
import { ComboboxElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/compact/icons';
import { color } from '../../../shared/compact/css';
import { compactFieldStyles } from '../../../shared/compact/field';
import { compactOptionListStyles } from '../../../shared/compact/option-list';

const d = design.sizes.default;

export class H5Combobox extends ComboboxElement {
  protected readonly icons = { expand: icons.arrowDown, collapse: icons.arrowUp, remove: icons.close };
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), css`
    [part="field"] { anchor-name: --field; }
    .control { padding-right: ${px(d.iconGap)}; text-overflow: ellipsis; }
    [part="button"] { flex: none; width: ${px(d.icon)}; height: ${px(d.icon)}; margin-right: ${px(d.padding)}; cursor: pointer; }
    [part="icon"] { display: block; width: 100%; height: 100%; fill: ${color(design.colors.icon)}; }

    /* With multiple, the chosen values and the input share the lines of the field, which grows with them. */
    :host([multiple]) [part="field"] {
      flex-wrap: wrap; gap: ${px(d.chipGap)}; box-sizing: border-box; height: auto; min-height: ${px(d.height)};
      padding: ${px((d.height - d.chipHeight) / 2)} ${px(d.padding + d.icon + d.iconGap)} ${px((d.height - d.chipHeight) / 2)} ${px((d.height - d.chipHeight) / 2)};
    }
    :host([multiple]) [part="button"] { position: absolute; top: 50%; right: 0; transform: translateY(-50%); }
    :host([multiple]) .control { flex: 1 1 64px; width: auto; min-width: 64px; height: ${px(d.chipHeight)}; padding: 0 0 0 ${px(d.padding - (d.height - d.chipHeight) / 2)}; }
    [part="chips"] { display: contents; }
    [part="chip"] {
      display: inline-flex; align-items: center; gap: 2px; box-sizing: border-box; max-width: 100%; height: ${px(d.chipHeight)}; padding: 0 2px 0 6px;
      border-radius: ${px(d.chipRadius)}; background: ${color(design.colors.chip)}; color: ${color(design.colors.chipText)};
      font-size: 12px; line-height: 16px; cursor: pointer;
    }
    [part="chip"]:hover { background: color-mix(in srgb, ${color(design.colors.chipText)} 10%, ${color(design.colors.chip)}); }
    [part="chip-label"] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    [part="remove"] { flex: none; width: ${px(d.chipIcon)}; height: ${px(d.chipIcon)}; fill: currentColor; }
    @media (forced-colors: active) { [part="chip"] { outline: 1px solid CanvasText; } }
  `, compactOptionListStyles(d.height)];
}

customElements.define('h5-combobox', H5Combobox);
