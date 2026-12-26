import { css } from 'lit';
import design from '../spec/design.carbon.json';
import { FieldTextElement } from '../element';
import { px } from '../../../shared/css';
import { color } from '../../../shared/carbon/css';
import { icons } from '../../../shared/carbon/icons';
import { carbonFieldStyles, carbonSideStyles } from '../../../shared/carbon/field';

const d = design.sizes.default;

export class H5FieldText extends FieldTextElement {
  protected readonly clearIcon = icons.close;
  constructor() { super('outlined'); }

  static styles = [carbonFieldStyles(d, { ...design.colors, ...design.variants.outlined }), carbonSideStyles(d, design.colors), css`

    .affix { flex: none; white-space: pre; cursor: text; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; color: ${color(design.colors.affix)}; }
    [part="prefix"] { padding-left: ${px(d.padding)}; }
    .with-leading > [part="prefix"] { padding-left: ${px(d.iconGap)}; }
    [part="prefix"] ~ .control { padding-left: ${px(d.affixGap)}; }
    [part="suffix"] { padding-right: ${px(d.padding)}; }
    .with-trailing > [part="suffix"] { padding-right: ${px(d.iconGap - (d.iconTarget - d.icon) / 2)}; }
    .control:has(~ [part="suffix"]) { padding-right: ${px(d.affixGap)}; }

    .below { display: flex; gap: ${px(d.iconGap)}; }
    [part="support"] { flex: 1; min-width: 0; }
    [part="counter"] { flex: none; }
  `];
}

customElements.define('h5-field-text', H5FieldText);
