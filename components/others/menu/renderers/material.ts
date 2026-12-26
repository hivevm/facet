import { css } from 'lit';
import design from '../spec/design.json';
import { MenuElement } from '../element';
import { px } from '../../../shared/css';
import { menuStyles } from '../../../shared/material/menu';

const d = design.sizes.default;

export type { MenuActionDetail } from '../element';

export class H5Menu extends MenuElement {
  static styles = [menuStyles(d, design.variants.menu), css`
    :host { display: inline-block; vertical-align: middle; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="trigger"] { display: inline-flex; anchor-name: --field; }
    /* The height limit leaves enough room either below or above the trigger. */
    [part="menu"] { min-width: ${px(d.minWidth)}; max-height: min(${px(d.menuMaxHeight)}, 50dvh - 40px); }
    [part="option"] { outline: none; }
    [part="option"]:focus-visible::after { opacity: .1; }
    [part="option"]:focus-visible { outline: 3px solid var(--md-sys-color-secondary); outline-offset: -3px; }
  `];
}

customElements.define('h5-menu', H5Menu);
