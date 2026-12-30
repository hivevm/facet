import { css } from 'lit';
import design from './menu.json';
import type { DesignEntry } from '../../../components/shared/design';
import { menuFrame, menuItemForced } from '../../../components/others/menu/frame';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { px } from '../../../components/shared/css';
import { color } from '../css';
import { menuStyles } from '../menu';

const d = design.sizes.default;

export const menu: DesignEntry = {
  icons: { submenu: icons.next, ...iconRoles('check') },
  styles: [menuStyles(d, design.variants.menu), menuFrame(d), css`
    :host { display: inline-block; vertical-align: middle; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="trigger"] { display: inline-flex; anchor-name: --field; }
    /* The height limit leaves enough room either below or above the trigger. */
    [part~="menu"] { min-width: ${px(d.minWidth)}; max-height: min(${px(d.menuMaxHeight)}, 50dvh - 40px); }
    [part="option"] { outline: none; }
    [part="option"]:focus-visible::after { opacity: .1; }
    [part="option"]:focus-visible { outline: 3px solid var(--md-sys-color-secondary); outline-offset: -3px; }
    [part="supporting"] { color: ${color(design.variants.menu.supporting)}; }
    /* An action that destroys (DSGN-tones-by-meaning): its label and icon. */
    [part="option"][data-tone="error"] { color: ${color(design.variants.menu.error)}; }
    /* An item whose submenu is open keeps the state layer of the focus. */
    [part="option"][aria-expanded="true"]::after { opacity: .1; }
    ${menuItemForced}
  `],
};
