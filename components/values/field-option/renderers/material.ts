import { css } from 'lit';
import design from '../spec/design.json';
import { FieldOptionElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { color } from '../../../shared/material/css';
import { fieldStyles, sideStyles } from '../../../shared/material/field';
import { optionListStyles } from '../../../shared/material/option-list';

const d = design.sizes.default;

export class H5FieldOption extends FieldOptionElement {
  protected readonly icons = { expand: icons.arrowDown, collapse: icons.arrowUp, remove: icons.close };
  protected readonly clearIcon = icons.cancel;
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), css`
    [part="field"] { anchor-name: --field; }
    .control { text-overflow: ellipsis; }
    [part="support"].empty { display: none; }

    /*
     * With multiple, the chosen values and the input share the lines of the field, which grows with
     * them. Icon and buttons stay in the middle.
     */
    :host([multiple]) [part="field"] {
      flex-wrap: wrap; gap: ${px(d.chipGap)}; box-sizing: border-box; height: auto; min-height: ${px(d.height)};
      padding: ${px(d.height - d.paddingBlock - d.lineHeight)} var(--end) ${px(d.paddingBlock)} calc(${px(d.padding)} + var(--leading));
    }
    :host([multiple]) :is([part="leading"], .trailing) { position: absolute; top: 50%; transform: translateY(-50%); margin: 0; }
    :host([multiple]) [part="leading"] { left: ${px(d.padding)}; }
    :host([multiple]) .trailing { right: ${px(d.padding - (d.iconTarget - d.icon) / 2)}; }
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
  `, optionListStyles(d.height)];
}

customElements.define('h5-field-option', H5FieldOption);
