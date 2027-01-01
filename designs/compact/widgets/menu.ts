import { css } from 'lit';
import design from './menu.json';
import type { Entry } from '../../../components/shared/design';
import { menuFrame, menuItemForced } from '../../../components/widgets/menu/frame';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { px } from '../../../components/shared/css';
import { color, font } from '../css';
import { compactMenuStyles } from '../menu';

const d = design.sizes.default;
const { menu: m } = design.variants;

export const menu: Entry<'menu'> = {
  icons: { submenu: icons.next, ...iconRoles('check') },
  styles: [compactMenuStyles(d, m), menuFrame(d), css`
    :host { display: inline-block; vertical-align: middle; font-family: ${font}; }
    [part="trigger"] { display: inline-flex; anchor-name: --field; }
    /* The height limit leaves enough room either below or above the trigger. */
    [part~="menu"] { min-width: ${px(d.minWidth)}; max-height: min(${px(d.menuMaxHeight)}, 50dvh - 24px); }
    [part="option"] { outline: none; }
    [part="option"]:focus-visible, [part="option"][aria-expanded="true"] { background: ${color(m.active)}; }
    [part="supporting"], [part="end"], [part="shortcut"], [part="line"] { color: ${color(m.supporting)}; }
    /* A line of text and a separator (CMP-menu-items-and-submenus). */
    [part="line"] { padding: 0 ${px(d.itemPadding)}; font-weight: 400; }
    [part="separator"] { margin: ${px(d.dividerGap)} 0; background: ${color(m.divider)}; }
    /* An action that destroys (DSGN-tones-by-meaning): its label and icon. */
    [part="option"][data-tone="error"] { color: ${color(m.error)}; }
    ${menuItemForced}
  `],
};
