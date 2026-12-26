import { css } from 'lit';
import design from '../spec/design.compact.json';
import { ChipAreaElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/compact/icons';
import { compactFieldStyles, compactSideStyles } from '../../../shared/compact/field';
import { compactOptionListStyles } from '../../../shared/compact/option-list';
// The chosen values are chips of this design.
import '../../../others/chip/renderers/compact';

const d = design.sizes.default;

export class H5ChipArea extends ChipAreaElement {
  protected readonly icons = { expand: icons.arrowDown, collapse: icons.arrowUp, remove: icons.close };
  protected readonly clearIcon = icons.close;
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), css`
    :host { width: 360px; max-width: 100%; vertical-align: top; }
    [part="field"] { anchor-name: --field; }
    .control { text-overflow: ellipsis; }
    /* Below the field, in lines. */
    [part="chips"] { display: flex; flex-wrap: wrap; gap: ${px(d.chipGap)}; padding-top: ${px(d.chipsGap)}; }
    [part="chips"][hidden] { display: none; }
    [part="chip"] { max-width: 100%; }
  `, compactOptionListStyles(d.height)];
}

customElements.define('h5-chip-area', H5ChipArea);
