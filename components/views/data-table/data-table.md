## Purpose
A data table shows rows of data in columns. People sort it by a column, select one or several rows
and go through it page by page.

## Usage
- Use it for data that people compare, scan or act on, for example orders or users. For a few
  options to choose from, a list is simpler.
- Give every table a `label`, or an `aria-label` if a heading next to it already names it.
- Numbers are written in the language of the page and aligned at the end, so that their digits line
  up.
- With `selectable="multiple"`, every row and the header have a checkbox. `selectable="single"`
  marks the selected row.
- Use `page-size` for long tables. A table scrolls when it is given a height, and its header stays
  in place.

## Columns and rows
`columns` and `rows` are properties, or JSON in their attributes. A column has a `key`, and
optionally a `label`, `sortable` (default `true`), `type` (`text` or `number`) and `align` (`start`
or `end`, numbers at the end). Rows are objects with a value for every key. `row-key` names the
value that identifies a row, `id` by default. The selected rows are in `values` and `value`.

```html
<h5-data-table label="Orders" selectable="multiple" page-size="10" sort-key="customer"
  columns='[{"key": "customer", "label": "Customer"}, {"key": "total", "label": "Total", "type": "number"}]'
  rows='[{"id": "1", "customer": "Lisbon Bakery", "total": 248.5}, {"id": "2", "customer": "Oslo Books", "total": 61.2}]'>
</h5-data-table>
```

The table sorts and pages by itself. For data from a server, set `manual`: the table then reports
`sort` and `page`, with `sortKey`, `sortDirection` and `page`, and the application sets the rows of
that page and `total`, the number of all rows.

## Own content in cells
Cells show their value as text. A subclass overrides `cell(row, column)` for links, chips or icons,
see "Extend a component" in the README:

```ts
class OrderTable extends customElements.get('h5-data-table') {
  cell(row, column) { return column.key === 'customer' ? html`<a href="/customers/${row.id}">${row.customer}</a>` : super.cell(row, column); }
}
```

## Next steps
This is the first version. Planned, but not yet there:
- Filtering and a search field above the table
- Resizing and reordering columns, hiding columns
- Virtual scrolling for many thousand rows
- Sticky first columns
- Expandable rows with details
- Editing cells in place
- States while a server loads rows, and a choice of the page size
