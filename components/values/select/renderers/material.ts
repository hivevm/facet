import { css } from 'lit';
import design from '../spec/design.json';
import { SelectElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { color } from '../../../shared/material/css';
import { fieldStyles } from '../../../shared/material/field';
import { optionListStyles } from '../../../shared/material/option-list';

const d = design.sizes.default;

export class H5Select extends SelectElement {
  protected readonly icons = { expand: icons.arrowDown, collapse: icons.arrowUp };
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), css`
    [part="field"] { anchor-name: --field; cursor: pointer; }
    /* No caret shows the focus here. */
    :host([variant="filled"]) .control:focus-visible { outline: 3px solid var(--md-sys-color-secondary); outline-offset: -3px; }
    .control { display: flex; align-items: center; padding-right: ${px(d.padding + d.icon + d.iconGap)}; user-select: none; }
    .control span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    [part="label"] { max-width: calc(100% - ${px(2 * d.padding + d.icon + d.iconGap)}); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    [part="icon"] {
      position: absolute; top: 50%; right: ${px(d.padding)}; width: ${px(d.icon)}; height: ${px(d.icon)};
      transform: translateY(-50%); pointer-events: none; fill: ${color(design.colors.label)};
    }
    .error [part="icon"] { fill: ${color(design.colors.error)}; }
    [part="support"].empty { display: none; }
  `, optionListStyles(d.height)];
}

customElements.define('h5-select', H5Select);
