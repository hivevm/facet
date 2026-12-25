import { css } from 'lit';
import design from '../spec/design.compact.json';
import { MenuElement } from '../element';
import { px } from '../../shared/css';
import { color, font } from '../../shared/compact';
import { compactMenuStyles } from '../../shared/compact-menu';

const d = design.sizes.default;
const { menu } = design.variants;

export type { MenuActionDetail } from '../element';

export class H5CompactMenu extends MenuElement {
  static styles = [compactMenuStyles(d, menu), css`
    :host { display: inline-block; vertical-align: middle; font-family: ${font}; }
    [part="trigger"] { display: inline-flex; anchor-name: --field; }
    /* The height limit leaves enough room either below or above the trigger. */
    [part="menu"] { min-width: ${px(d.minWidth)}; max-height: min(${px(d.menuMaxHeight)}, 50dvh - 24px); }
    [part="option"] { outline: none; }
    [part="option"]:focus-visible { background: ${color(menu.active)}; }
    @media (forced-colors: active) { [part="option"]:focus-visible { outline: 2px solid Highlight; outline-offset: -2px; } }
  `];
}

customElements.define('h5-compact-menu', H5CompactMenu);
