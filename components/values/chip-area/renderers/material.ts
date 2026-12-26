import { css } from 'lit';
import design from '../spec/design.json';
import { ChipAreaElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { fieldStyles, sideStyles } from '../../../shared/material/field';
import { optionListStyles } from '../../../shared/material/option-list';
// The chosen values are chips of this design.
import '../../../others/chip/renderers/material';

const d = design.sizes.default;

export class H5ChipArea extends ChipAreaElement {
  protected readonly icons = { expand: icons.arrowDown, collapse: icons.arrowUp, remove: icons.close };
  protected readonly clearIcon = icons.cancel;
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), css`
    :host { width: 360px; max-width: 100%; vertical-align: top; }
    [part="field"] { anchor-name: --field; }
    .control { text-overflow: ellipsis; }
    /* Below the field, in lines. */
    [part="chips"] { display: flex; flex-wrap: wrap; gap: ${px(d.chipGap)}; padding-top: ${px(d.chipsGap)}; }
    [part="chips"][hidden] { display: none; }
    [part="chip"] { max-width: 100%; }
    [part="support"].empty { display: none; }
  `, optionListStyles(d.height)];
}

customElements.define('h5-chip-area', H5ChipArea);
