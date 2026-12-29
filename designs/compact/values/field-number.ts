import { css } from 'lit';
import design from './field-number.json';
import { FieldNumberElement } from '../../../components/values/field-number/element';
import { icons } from '../icons';
import { compactFieldStyles, compactSideStyles } from '../field';

const d = design.sizes.default;

export class H5FieldNumber extends FieldNumberElement {
  protected readonly clearIcon = icons.close;
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), css`
    .control { font-variant-numeric: tabular-nums; }
  `];
}

customElements.define('h5-field-number', H5FieldNumber);
