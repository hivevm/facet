import { css } from 'lit';
import design from './select.json';
import { SelectElement } from '../../../components/values/select/element';
import { px } from '../../../components/shared/css';
import { icons } from '../icons';
import { color } from '../css';
import { compactFieldStyles } from '../field';
import { compactOptionListStyles } from '../option-list';

const d = design.sizes.default;

export class H5Select extends SelectElement {
  protected readonly icons = { expand: icons.arrowDown, collapse: icons.arrowUp };
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), css`
    [part="field"] { anchor-name: --field; cursor: pointer; }
    .control { display: flex; align-items: center; padding-right: ${px(d.iconGap)}; user-select: none; }
    /* A press on the label only moves the focus, as with a native select. */
    [part="label"] { pointer-events: none; }
    [part="icon"] { flex: none; width: ${px(d.icon)}; height: ${px(d.icon)}; margin-right: ${px(d.padding)}; pointer-events: none; fill: ${color(design.colors.icon)}; }
  `, compactOptionListStyles(d.height)];
}

customElements.define('h5-select', H5Select);
