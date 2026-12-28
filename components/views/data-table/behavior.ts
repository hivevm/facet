/** State, actions and reactions of the data table. Without Lit, without DOM. */

export type Align = 'start' | 'end';
export type ColumnType = 'text' | 'number';
/** A column: key of its value in the rows, heading and how it sorts and aligns. */
export interface Column { key: string; label: string; sortable: boolean; align: Align; type: ColumnType }
export type Row = Record<string, unknown>;
export type Selection = 'none' | 'single' | 'multiple';
export type Direction = 'ascending' | 'descending';
export interface Sort { key: string; direction: Direction }
/**
 * Cell that the keyboard is on. row: index in the rows that are shown, -1 for the header row.
 * column: index in all columns of the grid.
 */
export interface Cell { row: number; column: number }

export interface DataTableState {
  columns: Column[];
  rows: Row[];
  /** Name of the value that identifies a row. Rows without it are identified by their index. */
  rowKey: string;
  selectable: Selection;
  /** Keys of the selected rows. Keys without a row stay. Single: at most one. */
  values: string[];
  sort: Sort | null;
  /** Rows per page, 0: all on one page. */
  pageSize: number;
  /** From 0. */
  page: number;
  /** The application sorts and pages: the rows are the current page, already sorted. */
  manual: boolean;
  /** Number of all rows, with manual. Otherwise the number of rows. */
  total: number;
  /** For text: the order of the language. */
  locale: string;
  active: Cell;
  disabled: boolean;
}
export type Reaction = 'input' | 'change' | 'sort' | 'page';
export type DataTableConfig = Pick<DataTableState, 'columns' | 'rows' | 'rowKey' | 'selectable' | 'values' | 'sort' | 'pageSize' | 'page' | 'manual' | 'total' | 'locale' | 'disabled'>;

/**
 * A column from what an application gives: label from the key, numbers at the end, sortable unless
 * it says otherwise.
 */
export function toColumn(column: Partial<Column> & { key: string }): Column {
  const type = column.type === 'number' ? 'number' : 'text';
  return {
    key: column.key, label: column.label ?? column.key, sortable: column.sortable ?? true, type,
    align: column.align ?? (type === 'number' ? 'end' : 'start'),
  };
}

const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((v, i) => v === b[i]);
const empty = (value: unknown) => value === null || value === undefined || value === '';

export class DataTableBehavior {
  state: DataTableState = {
    columns: [], rows: [], rowKey: 'id', selectable: 'none', values: [], sort: null, pageSize: 0, page: 0, manual: false, total: 0,
    locale: 'en', active: { row: -1, column: 0 }, disabled: false,
  };
  private collator = new Intl.Collator('en', { numeric: true });

  constructor(private notify: (reaction?: Reaction) => void = () => {}) {}

  configure(patch: Partial<DataTableConfig>) {
    if (patch.locale && patch.locale !== this.state.locale) this.collator = new Intl.Collator(patch.locale, { numeric: true });
    Object.assign(this.state, patch);
    this.state.values = this.fit(this.state.values);
    this.state.page = Math.max(0, Math.min(this.state.page, this.pages - 1));
    this.state.active = this.clamp(this.state.active);
    this.notify();
  }

  /** Key of a row. */
  key(row: Row, index = this.state.rows.indexOf(row)): string {
    const value = row[this.state.rowKey];
    return empty(value) ? String(index) : String(value);
  }

  /** Columns of the grid: a column with checkboxes first, with multiple. */
  get offset(): number { return this.state.selectable === 'multiple' ? 1 : 0; }
  get columnCount(): number { return this.state.columns.length + this.offset; }

  /** Number of all rows, also those on other pages. */
  get count(): number { return this.state.manual ? Math.max(this.state.total, this.state.rows.length) : this.state.rows.length; }
  get pages(): number { return this.state.pageSize > 0 ? Math.max(1, Math.ceil(this.count / this.state.pageSize)) : 1; }
  /** Index of the first row of the page in all rows. */
  get first(): number { return this.state.pageSize > 0 ? this.state.page * this.state.pageSize : 0; }

  /** All rows in their order. With manual: as given. */
  get sorted(): Row[] {
    const { rows, sort, manual, columns } = this.state;
    const column = sort && columns.find((c) => c.key === sort.key);
    if (manual || !sort || !column) return rows;
    const sign = sort.direction === 'ascending' ? 1 : -1;
    // Array.prototype.sort is stable. Empty values are last in both directions.
    return [...rows].sort((a, b) => {
      const x = a[sort.key], y = b[sort.key];
      if (empty(x) || empty(y)) return Number(empty(x)) - Number(empty(y));
      const order = column.type === 'number' && typeof x === 'number' && typeof y === 'number' ? x - y : this.collator.compare(String(x), String(y));
      return sign * order;
    });
  }

  /** Rows of the current page. */
  get visible(): Row[] {
    const { pageSize, manual } = this.state;
    if (manual || pageSize <= 0) return manual && pageSize > 0 ? this.state.rows.slice(0, pageSize) : this.sorted;
    return this.sorted.slice(this.first, this.first + pageSize);
  }

  /** Whether a row is selected. */
  checked(row: Row): boolean { return this.state.values.includes(this.key(row)); }

  /** Header checkbox: every row, some or none of them selected. */
  get all(): boolean | 'mixed' {
    const { rows } = this.state, on = rows.filter((r) => this.checked(r)).length;
    return on > 0 && on === rows.length ? true : on ? 'mixed' : false;
  }

  /** Sorts by a column: first ascending, then the other way. Starts again on the first page. */
  sortBy(key: string) {
    const column = this.state.columns.find((c) => c.key === key);
    if (this.state.disabled || !column?.sortable) return;
    const { sort } = this.state;
    const direction: Direction = sort?.key === key && sort.direction === 'ascending' ? 'descending' : 'ascending';
    this.state.sort = { key, direction };
    this.state.page = 0;
    this.configure({});
    this.notify('sort');
  }

  /** Goes to a page, within the pages there are. */
  goTo(page: number) {
    const next = Math.max(0, Math.min(this.pages - 1, page));
    if (this.state.disabled || next === this.state.page) return;
    this.configure({ page: next });
    this.notify('page');
  }

  /** Moves the active cell by rows and columns, stops at the edges. */
  move(rows: number, columns = 0) {
    const { row, column } = this.state.active;
    this.moveTo({ row: row + rows, column: column + columns });
  }

  moveTo(cell: Cell) {
    if (this.state.disabled) return;
    this.state.active = this.clamp(cell);
    this.notify();
  }

  /**
   * Selects a row of the page, with multiple checks or unchecks it. Without an index: the active
   * row.
   */
  select(index = this.state.active.row) {
    const row = this.visible[index];
    const { selectable, values, disabled } = this.state;
    if (disabled || !row || selectable === 'none') return;
    const key = this.key(row);
    const next = selectable === 'single' ? [key] : values.includes(key) ? values.filter((v) => v !== key) : [...values, key];
    this.choose(next);
  }

  /** Multiple: selects every row, or none if all are selected. */
  selectAll() {
    if (this.state.disabled || this.state.selectable !== 'multiple') return;
    const keys = this.state.rows.map((r) => this.key(r));
    this.choose(this.all === true ? this.state.values.filter((v) => !keys.includes(v)) : [...new Set([...this.state.values, ...keys])]);
  }

  /**
   * Enter or Space on the active cell: sorts by a header, checks all in the header of the
   * checkboxes, selects a row.
   */
  activate() {
    const { row, column } = this.state.active;
    if (row >= 0) this.select(row);
    else if (column < this.offset) this.selectAll();
    else this.sortBy(this.state.columns[column - this.offset]?.key ?? '');
  }

  private choose(values: string[]) {
    const next = this.fit(values);
    if (same(next, this.state.values)) return;
    this.state.values = next;
    this.notify('input');
    this.notify('change');
  }

  /** Without duplicates, single: at most one, none: as given. */
  private fit(values: string[]): string[] {
    const unique = [...new Set(values)];
    return this.state.selectable === 'single' ? unique.slice(0, 1) : unique;
  }

  private clamp({ row, column }: Cell): Cell {
    return {
      row: Math.max(-1, Math.min(this.visible.length - 1, row)),
      column: Math.max(0, Math.min(this.columnCount - 1, column)),
    };
  }
}
