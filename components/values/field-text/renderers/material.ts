import { css } from 'lit';
import design from '../spec/design.json';
import { FieldTextElement } from '../element';
import { px } from '../../../shared/css';
import { color } from '../../../shared/material/css';
import { icons } from '../../../shared/material/icons';
import { fieldStyles, sideStyles } from '../../../shared/material/field';

const d = design.sizes.default;

export class H5FieldText extends FieldTextElement {
  protected readonly clearIcon = icons.cancel;
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), css`
    /* Without a value, the label is in their place. */
    .affix {
      flex: none; visibility: hidden; padding: ${px(d.height - d.paddingBlock - d.lineHeight)} 0 ${px(d.paddingBlock)}; white-space: pre; cursor: text;
      font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; color: ${color(design.colors.affix)};
    }
    [part="field"]:is(:focus-within, .populated) .affix { visibility: visible; }
    [part="prefix"] { padding-left: ${px(d.padding)}; }
    .with-leading > [part="prefix"] { padding-left: ${px(d.iconGap)}; }
    [part="prefix"] ~ .control { padding-left: ${px(d.affixGap)}; }
    [part="suffix"] { padding-right: ${px(d.padding)}; }
    .with-trailing > [part="suffix"] { padding-right: ${px(d.iconGap - (d.iconTarget - d.icon) / 2)}; }
    .control:has(~ [part="suffix"]) { padding-right: ${px(d.affixGap)}; }

    .below { display: flex; }
    [part="support"] { flex: 1; min-width: 0; }
    [part="counter"] {
      flex: none; padding: ${px(d.supportGap)} ${px(d.padding)} 0 0;
      font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(design.colors.supporting)};
    }
    [part="counter"].error { color: ${color(design.colors.error)}; }
  `];
}

customElements.define('h5-field-text', H5FieldText);
