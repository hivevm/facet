import { css } from 'lit';
import design from './data-table.json';
import type { DesignEntry } from '../../../components/shared/design';
import { dataTableFrame } from '../../../components/views/data-table/frame';
import { px } from '../../../components/shared/css';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { color } from '../css';

const d = design.sizes.default;
const { single, multiple } = design.variants;
const c = design.colors;

export const dataTable: DesignEntry = {
  icons: { sortAscending: icons.arrowUpward, sortDescending: icons.arrowDownward, previous: icons.previous, next: icons.next, ...iconRoles('check') },
  styles: [dataTableFrame(d), css`
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="label"] { font-weight: 500; color: ${color(c.label)}; }
    [part="scroll"] { background: ${color(single.container)}; color: ${color(single.text)}; box-shadow: inset 0 0 0 1px ${color(c.outline)}; }
    [part~="heading"], [part~="cell"], [part="empty"] { box-shadow: inset 0 -1px 0 ${color(single.divider)}; }
    tbody tr:last-child > * { box-shadow: none; }
    [part~="heading"] { background: ${color(single.container)}; font-weight: 500; color: ${color(single.heading)}; }
    [part="sort"] { fill: ${color(c.sort)}; }
    [part="row"]:hover > [part~="cell"] { background-color: color-mix(in srgb, currentColor 8%, transparent); }
    :host([selectable="single"]) [part="row"].selected > * { background: ${color(single.selected)}; color: ${color(single.selectedText)}; }
    :host([selectable="single"]) [part="row"].selected > :first-child { box-shadow: inset ${px(d.selectedBar)} 0 0 ${color(single.selectedText)}, inset 0 -1px 0 ${color(single.divider)}; }
    [part~="heading"]:focus-visible, [part~="cell"]:focus-visible, [part="empty"]:focus-visible { outline: 3px solid ${color(c.focus)}; outline-offset: -3px; }

    /* Checkboxes of multiple. */
    [part="mark"] { border: ${px(d.outline)} solid ${color(multiple.box)}; }
    [part="check"] { inset: ${px(-d.outline)}; fill: ${color(multiple.check)}; }
    .selected [part="mark"], [part="mark"][aria-checked="true"], [part="mark"].mixed { border-color: ${color(multiple.checked)}; background: ${color(multiple.checked)}; }
    [part="mark"].mixed::after { left: 2px; right: 2px; background: ${color(multiple.check)}; }
    [part="mark"]:focus-visible { outline: 3px solid ${color(c.focus)}; outline-offset: 2px; }

    [part="footer"] { color: ${color(c.footer)}; }
    :host([disabled]) { opacity: .38; }
    @media (forced-colors: active) {
      [part="scroll"] { border: 1px solid CanvasText; }
      [part="row"].selected > * { outline: 2px solid Highlight; outline-offset: -2px; }
      [part~="heading"]:focus-visible, [part~="cell"]:focus-visible { outline-color: CanvasText; }
      [part="mark"] { border-color: CanvasText !important; }
      [part="check"], [part="sort"] { fill: CanvasText !important; }
    }
  `],
};
