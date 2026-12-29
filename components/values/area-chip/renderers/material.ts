import { css } from 'lit';
import design from '../spec/design.json';
import chipDesign from '../../../others/chip/spec/design.json';
import { AreaChipElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { fieldStyles, sideStyles } from '../../../shared/material/field';
import { optionListStyles } from '../../../shared/material/option-list';
// The chosen values are chips of this design.
import '../../../others/chip/renderers/material';

const d = design.sizes.default;
/** Height of a chip of this design, and the room above and below the line of chips and input. */
const chip = chipDesign.sizes.default.height, top = d.height - d.paddingBlock - d.lineHeight, bottom = d.paddingBlock;

export class H5AreaChip extends AreaChipElement {
  protected readonly icons = { expand: icons.arrowDown, collapse: icons.arrowUp, remove: icons.close };
  protected readonly clearIcon = icons.cancel;
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), css`
    :host { width: 360px; max-width: 100%; vertical-align: top; }
    .control { text-overflow: ellipsis; }
    /*
     * The chips and the input share the lines of the field, which grows with them. Icon and buttons
     * stay beside the first line.
     */
    [part="field"] {
      anchor-name: --field; flex-wrap: wrap; align-content: flex-start; gap: ${px(d.chipGap)}; box-sizing: border-box; height: auto;
      min-height: ${px(top + chip + bottom)}; padding: ${px(top)} var(--end) ${px(bottom)} calc(${px(d.padding)} + var(--leading));
    }
    [part="field"].with-leading { padding-left: calc(${px(d.padding)} + var(--leading)); }
    :is([part="leading"], .trailing) { position: absolute; top: ${px(top + chip / 2)}; transform: translateY(-50%); margin: 0; }
    [part="leading"] { left: ${px(d.padding)}; }
    .trailing { right: ${px(d.padding - (d.iconTarget - d.icon) / 2)}; }
    :host [part="field"] > .control { flex: 1 1 64px; width: auto; min-width: 64px; height: ${px(chip)}; padding: 0 0 0 ${px(0)}; }
    /* Without a value, the label stands on the first line, also when the field has grown. */
    [part="label"] { top: ${px(top + chip / 2)}; }
    [part="chips"] { display: contents; }
    [part="chip"] { max-width: 100%; }
    [part="support"].empty { display: none; }
  `, optionListStyles(d.height)];
}

customElements.define('h5-area-chip', H5AreaChip);
