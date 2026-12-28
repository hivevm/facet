import { css } from 'lit';
import design from '../spec/design.compact.json';
import { FieldOptionElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/compact/icons';
import { color } from '../../../shared/compact/css';
import { compactFieldStyles, compactSideStyles } from '../../../shared/compact/field';
import { compactOptionListStyles } from '../../../shared/compact/option-list';

const d = design.sizes.default;

export class H5FieldOption extends FieldOptionElement {
  protected readonly icons = { expand: icons.arrowDown, collapse: icons.arrowUp, remove: icons.close };
  protected readonly clearIcon = icons.close;
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), css`
    [part="field"] { anchor-name: --field; }
    .control { text-overflow: ellipsis; }

    /*
     * With multiple, the chosen values and the input share the lines of the field, which grows with
     * them. Icon and buttons stay in the middle.
     */
    :host([multiple]) [part="field"] {
      flex-wrap: wrap; gap: ${px(d.chipGap)}; box-sizing: border-box; height: auto; min-height: ${px(d.height)};
      padding: ${px((d.height - d.chipHeight) / 2)} var(--end) ${px((d.height - d.chipHeight) / 2)} calc(${px((d.height - d.chipHeight) / 2)} + var(--leading));
    }
    :host([multiple]) :is([part="leading"], .trailing) { position: absolute; top: 50%; transform: translateY(-50%); margin: 0; }
    :host([multiple]) [part="leading"] { left: ${px(d.padding)}; }
    :host([multiple]) .trailing { right: ${px(d.padding - (d.iconTarget - d.icon) / 2)}; }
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

customElements.define('h5-field-option', H5FieldOption);
