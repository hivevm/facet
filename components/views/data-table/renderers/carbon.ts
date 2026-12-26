import { css, html } from 'lit';
import design from '../spec/design.carbon.json';
import { DataTableElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/carbon/icons';
import { color, font, tint } from '../../../shared/carbon/css';
import '../../../actions/icon-button/renderers/carbon';

const d = design.sizes.default;
const { single, multiple } = design.variants;
const c = design.colors;

export class H5DataTable extends DataTableElement {
  protected readonly icons = { sortAscending: icons.arrowUpward, sortDescending: icons.arrowDownward, previous: icons.previous, next: icons.next, check: icons.check };

  protected pageButton(direction: 'previous' | 'next', label: string, disabled: boolean) {
    return html`<h5-icon-button part=${direction} aria-label=${label} ?disabled=${disabled}>
      <svg viewBox="0 0 24 24" aria-hidden="true">${this.icons[direction]}</svg>
    </h5-icon-button>`;
  }

  static styles = [css`
    :host { display: inline-flex; flex-direction: column; max-width: 100%; vertical-align: top; font-family: ${font}; }
    [part="label"] {
      margin-bottom: ${px(d.labelGap)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; font-weight: 400; letter-spacing: .32px; color: ${color(c.label)};
    }
    [part="label"]:empty { display: none; }
    [part="scroll"] {
      overflow: auto; border-radius: ${px(d.radius)}; background: ${color(single.container)}; color: ${color(single.text)};
      box-shadow: inset 0 0 0 1px ${color(c.outline)};
    }
    [part="table"] { border-collapse: separate; border-spacing: 0; min-width: 100%; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; }
    [part~="heading"], [part~="cell"], [part="empty"] {
      box-sizing: border-box; padding: 0 ${px(d.padding)}; text-align: start; white-space: nowrap; outline: none;
      box-shadow: inset 0 -1px 0 ${color(single.divider)};
    }
    [part~="heading"] {
      position: sticky; top: 0; z-index: 1; height: ${px(d.headerHeight)}; background: ${color(single.header)};
      font-size: ${px(d.headingSize)}; font-weight: 600; color: ${color(single.heading)}; user-select: none;
    }
    [part~="heading"]:first-child { border-start-start-radius: ${px(d.radius)}; }
    [part~="heading"]:last-child { border-start-end-radius: ${px(d.radius)}; }
    [part~="heading"].sortable { cursor: pointer; }
    [part~="cell"], [part="empty"] { height: ${px(d.height)}; }
    tbody tr:last-child > * { box-shadow: none; }
    .end { text-align: end; }
    [part="heading-content"] { display: inline-flex; align-items: center; gap: ${px(d.gap)}; vertical-align: middle; }
    .end [part="heading-content"] { flex-direction: row-reverse; }
    [part="sort"] { flex: none; width: ${px(d.sortIcon)}; height: ${px(d.sortIcon)}; fill: ${color(c.sort)}; opacity: 0; }
    [part="sort"].on { opacity: 1; }
    [part~="heading"]:is(:hover, :focus-visible) [part="sort"]:not(.on) { opacity: .5; }
    [part="row"] { cursor: default; }
    :host(:not([selectable="none"])) [part="row"] { cursor: pointer; }
    [part="row"]:hover > [part~="cell"] { background: ${tint('transparent', 6)}; }
    :host([selectable="single"]) [part="row"].selected > * { background: ${color(single.selected)}; }
    :host([selectable="single"]) [part="row"].selected > :first-child { box-shadow: inset ${px(d.selectedBar)} 0 0 ${color(single.selectedBar)}, inset 0 -1px 0 ${color(single.divider)}; }
    [part~="heading"]:focus-visible, [part~="cell"]:focus-visible, [part="empty"]:focus-visible { outline: 2px solid ${color(c.focus)}; outline-offset: -2px; }
    [part~="select"] { width: ${px(d.box)}; }

    /* Checkboxes of multiple. */
    [part="mark"] {
      display: inline-block; position: relative; box-sizing: border-box; width: ${px(d.box)}; height: ${px(d.box)}; vertical-align: middle;
      border-radius: ${px(d.boxRadius)}; box-shadow: inset 0 0 0 1px ${color(multiple.box)}; outline: none;
    }
    [part="check"] { position: absolute; inset: 0; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: ${color(multiple.check)}; visibility: hidden; }
    .selected [part="mark"], [part="mark"][aria-checked="true"], [part="mark"].mixed { background: ${color(multiple.checked)}; box-shadow: none; }
    .selected [part="check"], [aria-checked="true"] [part="check"] { visibility: visible; }
    [part="mark"].mixed::after { content: ""; position: absolute; left: 3px; right: 3px; top: calc(50% - 1px); height: 2px; background: ${color(multiple.check)}; }
    [part="mark"]:focus-visible { outline: 2px solid ${color(c.focus)}; outline-offset: 2px; }

    [part="footer"] {
      display: flex; align-items: center; justify-content: flex-end; gap: ${px(d.footerGap)}; box-sizing: border-box; min-height: ${px(d.footerHeight)};
      padding: 0 ${px(d.footerGap)} 0 ${px(d.padding)}; font-size: ${px(d.footerSize)}; color: ${color(c.footer)};
    }
    [part="range"] { margin-inline-end: ${px(d.padding)}; }
    :host([disabled]) { opacity: .45; }
    :host([disabled]) [part="table"] { pointer-events: none; }
    @media (forced-colors: active) {
      [part="scroll"] { border: 1px solid CanvasText; }
      [part="row"].selected > * { outline: 2px solid Highlight; outline-offset: -2px; }
      [part~="heading"]:focus-visible, [part~="cell"]:focus-visible { outline-color: CanvasText; }
      [part="mark"] { border: 1px solid CanvasText; }
      [part="check"], [part="sort"] { fill: CanvasText !important; }
    }
  `];
}

customElements.define('h5-data-table', H5DataTable);
