import { css, html } from 'lit';
import design from '../spec/design.json';
import { TextFieldElement } from '../element';
import { px } from '../../shared/css';
import { color } from '../../shared/material/css';
import { fieldStyles } from '../../shared/material/field';
import '../../icon-button/renderers/material';

const d = design.sizes.default;

export class H5TextField extends TextFieldElement {
  constructor() { super('filled'); }

  protected clearButton() {
    return html`<h5-icon-button part="clear" aria-label="Clear">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm3.6-13L12 10.6 8.4 7 7 8.4 10.6 12 7 15.6 8.4 17l3.6-3.6 3.6 3.6 1.4-1.4-3.6-3.6L17 8.4z"></path></svg>
    </h5-icon-button>`;
  }

  static styles = [fieldStyles(d, design.variants, design.colors), css`
    [part="field"] { --leading: 0px; --trailing: 0px; display: flex; }
    .with-leading { --leading: ${px(d.icon + d.iconGap)}; }
    .with-trailing { --trailing: ${px(d.icon + d.iconGap)}; }
    .control { flex: 1; width: 0; min-width: 0; }
    [part="label"] {
      left: calc(${px(d.padding)} + var(--leading)); max-width: calc(100% - ${px(2 * d.padding)} - var(--leading) - var(--trailing));
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .icon { flex: none; align-self: center; display: flex; align-items: center; justify-content: center; width: ${px(d.icon)}; height: ${px(d.icon)}; color: ${color(design.colors.icon)}; }
    .icon[hidden] { display: none; }
    [part="leading"] { margin-left: ${px(d.padding)}; }
    [part="trailing"] { margin-right: ${px(d.padding)}; }
    .error [part="trailing"] { color: ${color(design.colors.error)}; --md-sys-color-on-surface-variant: ${color(design.colors.error)}; }
    /* An icon button is larger than the icon and extends beyond its place on all sides. */
    ::slotted(*), [part="clear"] { flex: none; }
    .clear { display: contents; }
    ::slotted(svg) { width: 100%; height: 100%; fill: currentColor; }

    /* Without a value, the label is in their place. */
    .affix {
      flex: none; visibility: hidden; padding: ${px(d.height - d.paddingBlock - d.lineHeight)} 0 ${px(d.paddingBlock)}; white-space: pre; cursor: text;
      font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; color: ${color(design.colors.affix)};
    }
    [part="field"]:is(:focus-within, .populated) .affix { visibility: visible; }
    [part="prefix"] { padding-left: ${px(d.padding)}; }
    [part="prefix"] ~ .control { padding-left: ${px(d.affixGap)}; }
    [part="suffix"] { padding-right: ${px(d.padding)}; }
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

customElements.define('h5-text-field', H5TextField);
