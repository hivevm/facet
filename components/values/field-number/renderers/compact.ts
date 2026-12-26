import { css } from 'lit';
import design from '../spec/design.compact.json';
import { FieldNumberElement } from '../element';
import { icons } from '../../../shared/compact/icons';
import { compactFieldStyles, compactSideStyles } from '../../../shared/compact/field';

const d = design.sizes.default;

export class H5FieldNumber extends FieldNumberElement {
  protected readonly clearIcon = icons.close;
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), css`
    .control { font-variant-numeric: tabular-nums; }
  `];
}

customElements.define('h5-field-number', H5FieldNumber);
