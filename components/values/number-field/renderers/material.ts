import { css } from 'lit';
import design from '../spec/design.json';
import { NumberFieldElement } from '../element';
import { icons } from '../../../shared/material/icons';
import { fieldStyles, sideStyles } from '../../../shared/material/field';

const d = design.sizes.default;

export class H5NumberField extends NumberFieldElement {
  protected readonly clearIcon = icons.cancel;
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), css`
    .control { font-variant-numeric: tabular-nums; }
    [part="support"].empty { display: none; }
  `];
}

customElements.define('h5-number-field', H5NumberField);
