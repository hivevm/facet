import { css } from 'lit';
import design from '../spec/design.carbon.json';
import { MenuElement } from '../element';
import { menuFrame } from '../frame';
import { icons } from '../../../shared/carbon/icons';
import { px } from '../../../shared/css';
import { color, font } from '../../../shared/carbon/css';
import { carbonMenuStyles } from '../../../shared/carbon/menu';

const d = design.sizes.default;
const { menu } = design.variants;

export type { MenuActionDetail } from '../element';

export class H5Menu extends MenuElement {
  protected readonly icons = { check: icons.check, submenu: icons.next };

  static styles = [carbonMenuStyles(d, menu), menuFrame(d), css`
    :host { display: inline-block; vertical-align: middle; font-family: ${font}; }
    [part="trigger"] { display: inline-flex; anchor-name: --field; }
    /* The height limit leaves enough room either below or above the trigger. */
    [part~="menu"] { min-width: ${px(d.minWidth)}; max-height: min(${px(d.menuMaxHeight)}, 50dvh - 24px); }
    [part="option"] { outline: none; }
    [part="option"]:focus-visible, [part="option"][aria-expanded="true"] { background: ${color(menu.active)}; }
    [part="supporting"] { color: ${color(menu.supporting)}; }
    /*
     * An action that destroys, as the danger item of Carbon (DSGN-tones-by-meaning): its label and
     * icon, and with the keyboard on it, in the danger color.
     */
    [part="option"][data-tone="error"] { color: ${color(menu.error)}; }
    [part="option"][data-tone="error"]:is(:focus-visible, [aria-expanded="true"]) { background: ${color(menu.errorActive)}; color: ${color(menu.onErrorActive)}; }
    [part="option"][data-tone="error"]:is(:focus-visible, [aria-expanded="true"]) [part="supporting"] { color: inherit; }
    @media (forced-colors: active) { [part="option"]:focus-visible { outline: 2px solid Highlight; outline-offset: -2px; } }
  `];
}

customElements.define('h5-menu', H5Menu);
