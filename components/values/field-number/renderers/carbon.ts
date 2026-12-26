import { css } from 'lit';
import design from '../spec/design.carbon.json';
import { FieldNumberElement } from '../element';
import { icons } from '../../../shared/carbon/icons';
import { carbonFieldStyles, carbonSideStyles } from '../../../shared/carbon/field';

const d = design.sizes.default;

export class H5FieldNumber extends FieldNumberElement {
  protected readonly clearIcon = icons.close;
  constructor() { super('outlined'); }

  static styles = [carbonFieldStyles(d, { ...design.colors, ...design.variants.outlined }), carbonSideStyles(d, design.colors), css`
    .control { font-variant-numeric: tabular-nums; }
  `];
}

customElements.define('h5-field-number', H5FieldNumber);
