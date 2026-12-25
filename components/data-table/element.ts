/** Binding of the data table: properties, events, keyboard, ARIA and the markup that carries them. A renderer adds the look. */
import { LitElement, html, nothing, type PropertyDeclarations, type SVGTemplateResult, type TemplateResult } from 'lit';
import { DataTableBehavior, toColumn, type Column, type DataTableConfig, type Direction, type Reaction, type Row, type Selection } from './behavior';
import { Texts } from '../shared/texts';

export type { Column, Row, Selection, Direction };

/** Icons of the design, in a box of 24 × 24. */
export interface DataTableIcons { sortAscending: SVGTemplateResult; sortDescending: SVGTemplateResult; previous: SVGTemplateResult; next: SVGTemplateResult; check: SVGTemplateResult }

const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((v, i) => v === b[i]);

/**
 * A table of rows and columns, as an ARIA grid: sorting, selection of one or several rows and pages.
 * columns and rows are properties, or JSON in the attributes. With manual, the application sorts and pages (events sort and page).
 */
export abstract class DataTableElement extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    label: {},
    columns: { type: Array },
    rows: { type: Array },
    rowKey: { attribute: 'row-key' },
    selectable: { reflect: true },
    value: {},
    values: { attribute: false },
    sortKey: { attribute: 'sort-key' },
    sortDirection: { attribute: 'sort-direction' },
    pageSize: { type: Number, attribute: 'page-size' },
    page: { type: Number },
    total: { type: Number },
    manual: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
  };
  /** Name of the table, shown above it. Without it, the table needs an aria-label. */
  declare label: string;
  /** Columns: key, and optionally label, sortable (default true), align ('start', 'end') and type ('text', 'number'). */
  declare columns: (Partial<Column> & { key: string })[];
  declare rows: Row[];
  /** Name of the value that identifies a row, default id. */
  declare rowKey: string;
  /** none, single or multiple rows can be selected. */
  declare selectable: Selection;
  /** Key of the first selected row. Setting it selects this row only. */
  declare value: string;
  /** Keys of all selected rows. */
  declare values: string[];
  /** Column that the rows are sorted by, empty: as given. */
  declare sortKey: string;
  declare sortDirection: Direction;
  /** Rows per page, 0: all. */
  declare pageSize: number;
  /** Current page, from 0. */
  declare page: number;
  /** With manual: the number of all rows. */
  declare total: number;
  /** The application sorts and pages: rows are the current page. */
  declare manual: boolean;
  declare disabled: boolean;

  /** Icons of the design, see DataTableIcons. */
  protected abstract readonly icons: DataTableIcons;
  /** Button of the design for the previous or next page, with part="previous" or "next", an aria-label and the icon. */
  protected abstract pageButton(direction: 'previous' | 'next', label: string, disabled: boolean): TemplateResult;

  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);
  protected behavior = new DataTableBehavior((reaction) => this.react(reaction));
  /** The focus follows the active cell, after it was moved by keys or the pointer. */
  private follow = false;
  /** value as the behavior last gave it. A different one was set by the application. */
  private given = '';

  constructor() {
    super();
    this.label = '';
    this.columns = [];
    this.rows = [];
    this.rowKey = 'id';
    this.selectable = 'none';
    this.value = '';
    this.values = [];
    this.sortKey = '';
    this.sortDirection = 'ascending';
    this.pageSize = 0;
    this.page = 0;
    this.total = 0;
    this.manual = false;
    this.disabled = false;
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    const { values, sort, page } = this.behavior.state;
    if (!same(this.values, values)) this.values = [...values];
    this.value = this.given = values[0] ?? '';
    this.sortKey = sort?.key ?? '';
    if (sort) this.sortDirection = sort.direction;
    this.page = page;
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  }

  /** Properties to behavior. A new value replaces the values. */
  private push() {
    if (this.value !== this.given) this.values = this.value ? [this.value] : [];
    const s = this.behavior.state;
    const sort = this.sortKey ? { key: this.sortKey, direction: this.sortDirection } : null;
    const config: Partial<DataTableConfig> = {
      rowKey: this.rowKey, selectable: this.selectable, pageSize: this.pageSize, page: this.page, manual: this.manual, total: this.total,
      disabled: this.disabled, locale: this.texts.lang,
    };
    const columns = this.columnsChanged();
    const changed = columns || (Object.keys(config) as (keyof DataTableConfig)[]).some((key) => s[key] !== config[key])
      || s.rows !== this.rows || !same(s.values, this.values) || JSON.stringify(s.sort) !== JSON.stringify(sort);
    if (changed) this.behavior.configure({ ...config, rows: this.rows ?? [], values: this.values, sort, columns: (this.columns ?? []).map(toColumn) });
  }

  private lastColumns?: DataTableElement['columns'];
  private columnsChanged() {
    const changed = this.lastColumns !== this.columns;
    this.lastColumns = this.columns;
    return changed;
  }

  willUpdate() { this.push(); }

  updated() {
    if (!this.follow) return;
    this.follow = false;
    this.renderRoot.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }

  /**
   * Content of a cell. Extension point: subclasses override it for own content, such as links, chips or icons.
   * Numbers are written in the language of the page.
   */
  protected cell(row: Row, column: Column): unknown {
    const value = row[column.key];
    if (value === null || value === undefined) return '';
    return column.type === 'number' && typeof value === 'number' ? new Intl.NumberFormat(this.texts.lang).format(value) : String(value);
  }

  render() {
    const b = this.behavior, { columns, selectable, sort, pageSize, active } = b.state, m = this.texts.messages;
    const rows = b.visible, multiple = selectable === 'multiple', first = b.first;
    const focus = (row: number, column: number) => (!this.disabled && active.row === row && active.column === column ? 0 : -1);
    const all = b.all;
    const direction = (column: Column) => (sort?.key === column.key ? sort.direction : column.sortable ? 'none' : nothing);
    return html`
      <div part="label" id="label">${this.label}</div>
      <div part="scroll">
      <table part="table" role="grid" aria-labelledby=${this.label ? 'label' : nothing}
        aria-label=${this.label ? nothing : this.getAttribute('aria-label') ?? nothing}
        aria-rowcount=${b.count + 1} aria-colcount=${b.columnCount} aria-multiselectable=${selectable === 'none' ? nothing : multiple}
        aria-disabled=${this.disabled} @keydown=${this.onKey}>
        <thead><tr part="header" aria-rowindex="1">
          ${multiple ? html`<th part="heading select" aria-colindex="1" @click=${() => this.act(-1, 0, () => b.selectAll())}>
            <span part="mark" class=${all === 'mixed' ? 'mixed' : ''} role="checkbox" aria-checked=${String(all)} aria-label=${m.selectAll}
              tabindex=${focus(-1, 0)}><svg part="check" viewBox="0 0 24 24" aria-hidden="true">${this.icons.check}</svg></span></th>` : nothing}
          ${columns.map((column, i) => html`<th part="heading" class="${column.align} ${column.sortable ? 'sortable' : ''}" scope="col"
            aria-colindex=${i + 1 + b.offset} aria-sort=${direction(column)} tabindex=${focus(-1, i + b.offset)}
            @click=${() => this.act(-1, i + b.offset, () => b.sortBy(column.key))}>
            <span part="heading-content"><span part="heading-text">${column.label}</span>${column.sortable ? html`<svg part="sort" class=${sort?.key === column.key ? 'on' : ''} viewBox="0 0 24 24" aria-hidden="true">${
              sort?.key === column.key && sort.direction === 'descending' ? this.icons.sortDescending : this.icons.sortAscending}</svg>` : nothing}</span></th>`)}
        </tr></thead>
        <tbody>${rows.length ? rows.map((row, r) => {
          const selected = b.checked(row);
          return html`<tr part="row" class=${selected ? 'selected' : ''} aria-rowindex=${first + r + 2}
            aria-selected=${selectable === 'none' ? nothing : selected} @click=${(e: Event) => this.onRow(e, r)}>
            ${multiple ? html`<td part="cell select" aria-colindex="1" tabindex=${focus(r, 0)}><span part="mark" aria-hidden="true"><svg part="check" viewBox="0 0 24 24">${this.icons.check}</svg></span></td>` : nothing}
            ${columns.map((column, c) => html`<td part="cell" class=${column.align} aria-colindex=${c + 1 + b.offset} tabindex=${focus(r, c + b.offset)}>${this.cell(row, column)}</td>`)}
          </tr>`;
        }) : html`<tr part="row"><td part="empty" colspan=${b.columnCount} tabindex=${focus(0, 0)}>${m.noRows}</td></tr>`}</tbody>
      </table>
      </div>
      ${pageSize > 0 ? html`<div part="footer">
        <span part="range" aria-live="polite">${m.rowRange(this.number(rows.length ? first + 1 : 0), this.number(first + rows.length), this.number(b.count))}</span>
        <span @click=${() => this.act(active.row, active.column, () => b.goTo(b.state.page - 1), false)}>${this.pageButton('previous', m.previousPage, this.disabled || b.state.page === 0)}</span>
        <span @click=${() => this.act(active.row, active.column, () => b.goTo(b.state.page + 1), false)}>${this.pageButton('next', m.nextPage, this.disabled || b.state.page >= b.pages - 1)}</span>
      </div>` : nothing}`;
  }

  private number(n: number) { return new Intl.NumberFormat(this.texts.lang).format(n); }

  /** Runs an action on a cell that the pointer chose, with the current properties. */
  private act(row: number, column: number, action: () => void, focus = true) {
    if (this.disabled) return;
    this.push();
    if (focus) { this.behavior.moveTo({ row, column }); this.follow = true; }
    action();
  }

  private onRow(e: Event, row: number) {
    const cell = (e.target as Element).closest('td');
    const column = cell ? Number(cell.getAttribute('aria-colindex') ?? 1) - 1 : 0;
    this.act(row, column, () => this.behavior.select(row));
  }

  private onKey(e: KeyboardEvent) {
    if (e.isComposing || this.disabled) return;
    this.push();
    const b = this.behavior, { page } = b.state, ctrl = e.ctrlKey || e.metaKey;
    const keys: Record<string, () => void> = {
      ArrowDown: () => b.move(1), ArrowUp: () => b.move(-1), ArrowRight: () => b.move(0, 1), ArrowLeft: () => b.move(0, -1),
      Home: () => b.moveTo({ row: ctrl ? -1 : b.state.active.row, column: 0 }),
      End: () => b.moveTo({ row: ctrl ? Infinity : b.state.active.row, column: Infinity }),
      PageDown: () => (b.state.pageSize > 0 ? b.goTo(page + 1) : b.move(10)),
      PageUp: () => (b.state.pageSize > 0 ? b.goTo(page - 1) : b.move(-10)),
      Enter: () => b.activate(), ' ': () => b.activate(),
    };
    const action = ctrl && e.key === 'a' && b.state.selectable === 'multiple' ? () => b.selectAll()
      : !ctrl || e.key === 'Home' || e.key === 'End' ? (Object.hasOwn(keys, e.key) ? keys[e.key] : undefined) : undefined;
    if (!action) return;
    this.follow = true;
    action();
    e.preventDefault();
    e.stopPropagation();
  }
}
