import { css } from 'lit';
import design from '../spec/design.json';
import { NumberFieldElement } from '../element';
import { px } from '../../../shared/css';
import { fieldStyles } from '../../../shared/material/field';

const d = design.sizes.default;

export class H5NumberField extends NumberFieldElement {
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), css`
    [part="label"] { max-width: calc(100% - ${px(2 * d.padding)}); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .control { font-variant-numeric: tabular-nums; }
    [part="support"].empty { display: none; }
  `];
}

customElements.define('h5-number-field', H5NumberField);
