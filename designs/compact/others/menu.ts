import { css } from 'lit';
import design from './menu.json';
import { MenuElement } from '../../../components/others/menu/element';
import { menuFrame } from '../../../components/others/menu/frame';
import { icons } from '../icons';
import { px } from '../../../components/shared/css';
import { color, font } from '../css';
import { compactMenuStyles } from '../menu';

const d = design.sizes.default;
const { menu } = design.variants;

export type { MenuActionDetail } from '../../../components/others/menu/element';

export class H5Menu extends MenuElement {
  protected readonly icons = { check: icons.check, submenu: icons.next };

  static styles = [compactMenuStyles(d, menu), menuFrame(d), css`
    :host { display: inline-block; vertical-align: middle; font-family: ${font}; }
    [part="trigger"] { display: inline-flex; anchor-name: --field; }
    /* The height limit leaves enough room either below or above the trigger. */
    [part~="menu"] { min-width: ${px(d.minWidth)}; max-height: min(${px(d.menuMaxHeight)}, 50dvh - 24px); }
    [part="option"] { outline: none; }
    [part="option"]:focus-visible, [part="option"][aria-expanded="true"] { background: ${color(menu.active)}; }
    [part="supporting"] { color: ${color(menu.supporting)}; }
    /* An action that destroys (DSGN-tones-by-meaning): its label and icon. */
    [part="option"][data-tone="error"] { color: ${color(menu.error)}; }
    @media (forced-colors: active) { [part="option"]:focus-visible { outline: 2px solid Highlight; outline-offset: -2px; } }
  `];
}

customElements.define('h5-menu', H5Menu);
