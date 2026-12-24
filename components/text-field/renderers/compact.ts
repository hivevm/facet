import { css, html } from 'lit';
import design from '../spec/design.compact.json';
import { TextFieldElement } from '../element';
import { px } from '../../shared/css';
import { color } from '../../shared/compact';
import { compactFieldStyles } from '../../shared/compact-field';
import '../../icon-button/renderers/compact';

const d = design.sizes.default;

export class H5CompactTextField extends TextFieldElement {
  declare variant: keyof typeof design.variants;

  constructor() { super('outlined'); }

  protected clearButton() {
    return html`<h5-compact-icon-button part="clear" aria-label="Clear">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4l5.6 5.6L5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6z"></path></svg>
    </h5-compact-icon-button>`;
  }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), css`
    .icon { flex: none; display: flex; align-items: center; justify-content: center; width: ${px(d.icon)}; height: ${px(d.icon)}; color: ${color(design.colors.icon)}; }
    .icon[hidden] { display: none; }
    [part="leading"] { margin-left: ${px(d.padding)}; }
    [part="trailing"] { margin-right: ${px(d.padding)}; }
    .with-leading .control { padding-left: ${px(d.iconGap)}; }
    .with-trailing .control { padding-right: ${px(d.iconGap)}; }
    /* An icon button is larger than the icon and extends beyond its place on all sides. */
    .clear { display: contents; }
    ::slotted(*), [part="clear"] { flex: none; }
    ::slotted(svg) { width: 100%; height: 100%; fill: currentColor; }

    .affix { flex: none; white-space: pre; cursor: text; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; color: ${color(design.colors.affix)}; }
    [part="prefix"] { padding-left: ${px(d.padding)}; }
    .with-leading [part="prefix"] { padding-left: ${px(d.iconGap)}; }
    [part="prefix"] ~ .control { padding-left: ${px(d.affixGap)}; }
    [part="suffix"] { padding-right: ${px(d.padding)}; }
    .with-trailing [part="suffix"] { padding-right: ${px(d.iconGap)}; }
    .control:has(~ [part="suffix"]) { padding-right: ${px(d.affixGap)}; }

    .below { display: flex; gap: ${px(d.iconGap)}; }
    [part="support"] { flex: 1; min-width: 0; }
    [part="counter"] { flex: none; }
  `];
}

customElements.define('h5-compact-text-field', H5CompactTextField);
