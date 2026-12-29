import { css } from 'lit';
import design from './field-number.json';
import { FieldNumberElement } from '../../../components/values/field-number/element';
import { icons } from '../icons';
import { carbonFieldStyles, carbonSideStyles } from '../field';

const d = design.sizes.default;

export class H5FieldNumber extends FieldNumberElement {
  protected readonly clearIcon = icons.close;
  constructor() { super('outlined'); }

  static styles = [carbonFieldStyles(d, { ...design.colors, ...design.variants.outlined }), carbonSideStyles(d, design.colors), css`
    .control { font-variant-numeric: tabular-nums; }
  `];
}

customElements.define('h5-field-number', H5FieldNumber);
