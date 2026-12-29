import { css } from 'lit';
import design from '../spec/design.compact.json';
import chipDesign from '../../../others/chip/spec/design.compact.json';
import { AreaChipElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/compact/icons';
import { compactFieldStyles, compactSideStyles } from '../../../shared/compact/field';
import { compactOptionListStyles } from '../../../shared/compact/option-list';
// The chosen values are chips of this design.
import '../../../others/chip/renderers/compact';

const d = design.sizes.default;
/** Height of a chip of this design, and the room above and below the line of chips and input. */
const chip = chipDesign.sizes.default.height, top = (d.height - chip) / 2, bottom = (d.height - chip) / 2;

export class H5AreaChip extends AreaChipElement {
  protected readonly icons = { expand: icons.arrowDown, collapse: icons.arrowUp, remove: icons.close };
  protected readonly clearIcon = icons.close;
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), css`
    :host { width: 360px; max-width: 100%; vertical-align: top; }
    .control { text-overflow: ellipsis; }
    /*
     * The chips and the input share the lines of the field, which grows with them. Icon and buttons
     * stay beside the first line.
     */
    [part="field"] {
      anchor-name: --field; flex-wrap: wrap; align-content: flex-start; gap: ${px(d.chipGap)}; box-sizing: border-box; height: auto;
      min-height: ${px(top + chip + bottom)}; padding: ${px(top)} var(--end) ${px(bottom)} calc(${px((d.height - chip) / 2)} + var(--leading));
    }
    [part="field"].with-leading { padding-left: calc(${px(d.padding)} + var(--leading)); }
    :is([part="leading"], .trailing) { position: absolute; top: ${px(top + chip / 2)}; transform: translateY(-50%); margin: 0; }
    [part="leading"] { left: ${px(d.padding)}; }
    .trailing { right: ${px(d.padding - (d.iconTarget - d.icon) / 2)}; }
    :host [part="field"] > .control { flex: 1 1 64px; width: auto; min-width: 64px; height: ${px(chip)}; padding: 0 0 0 ${px(d.padding - (d.height - chip) / 2)}; }
    [part="chips"] { display: contents; }
    [part="chip"] { max-width: 100%; }
  `, compactOptionListStyles(d.height)];
}

customElements.define('h5-area-chip', H5AreaChip);
