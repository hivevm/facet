import { css } from 'lit';
import design from './data-table.json';
import type { DesignEntry } from '../../../components/shared/design';
import { dataTableFrame } from '../../../components/views/data-table/frame';
import { px } from '../../../components/shared/css';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { color, font, tint } from '../css';

const d = design.sizes.default;
const { single, multiple } = design.variants;
const c = design.colors;

export const dataTable: DesignEntry = {
  icons: { sortAscending: icons.arrowUpward, sortDescending: icons.arrowDownward, previous: icons.previous, next: icons.next, ...iconRoles('check') },
  styles: [dataTableFrame(d), css`
    :host { font-family: ${font}; }
    [part="label"] { font-weight: 400; letter-spacing: .32px; color: ${color(c.label)}; }
    [part="scroll"] { background: ${color(single.container)}; color: ${color(single.text)}; box-shadow: inset 0 0 0 1px ${color(c.outline)}; }
    [part~="heading"], [part~="cell"], [part="empty"] { box-shadow: inset 0 -1px 0 ${color(single.divider)}; }
    tbody tr:last-child > * { box-shadow: none; }
    [part~="heading"] { background: ${color(single.header)}; font-weight: 600; color: ${color(single.heading)}; }
    [part~="heading"]:first-child { border-start-start-radius: ${px(d.radius)}; }
    [part~="heading"]:last-child { border-start-end-radius: ${px(d.radius)}; }
    [part="sort"] { fill: ${color(c.sort)}; }
    [part="row"]:hover > [part~="cell"] { background: ${tint('transparent', 6)}; }
    :host([selectable="single"]) [part="row"].selected > * { background: ${color(single.selected)}; }
    :host([selectable="single"]) [part="row"].selected > :first-child { box-shadow: inset ${px(d.selectedBar)} 0 0 ${color(single.selectedBar)}, inset 0 -1px 0 ${color(single.divider)}; }
    [part~="heading"]:focus-visible, [part~="cell"]:focus-visible, [part="empty"]:focus-visible { outline: 2px solid ${color(c.focus)}; outline-offset: -2px; }

    /* Checkboxes of multiple. */
    [part="mark"] { box-shadow: inset 0 0 0 1px ${color(multiple.box)}; }
    [part="check"] { inset: 0; fill: ${color(multiple.check)}; }
    .selected [part="mark"], [part="mark"][aria-checked="true"], [part="mark"].mixed { background: ${color(multiple.checked)}; box-shadow: none; }
    [part="mark"].mixed::after { left: 3px; right: 3px; background: ${color(multiple.check)}; }
    [part="mark"]:focus-visible { outline: 2px solid ${color(c.focus)}; outline-offset: 2px; }

    [part="footer"] { color: ${color(c.footer)}; }
    :host([disabled]) { opacity: .45; }
    @media (forced-colors: active) {
      [part="scroll"] { border: 1px solid CanvasText; }
      [part="row"].selected > * { outline: 2px solid Highlight; outline-offset: -2px; }
      [part~="heading"]:focus-visible, [part~="cell"]:focus-visible { outline-color: CanvasText; }
      [part="mark"] { border: 1px solid CanvasText; }
      [part="check"], [part="sort"] { fill: CanvasText !important; }
    }
  `],
};
