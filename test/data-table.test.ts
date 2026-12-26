import { expect, mock, test } from 'bun:test';
import { DataTableBehavior, toColumn } from '../components/views/data-table/behavior';

const rows = [
  { id: 'a', name: 'Banana', price: 3 },
  { id: 'b', name: 'apple', price: 10 },
  { id: 'c', name: 'Cherry', price: null },
  { id: 'd', name: 'Äpfel', price: 1 },
  { id: 'e', name: 'Date', price: 3 },
];
const columns = [toColumn({ key: 'name' }), toColumn({ key: 'price', type: 'number' }), toColumn({ key: 'id', sortable: false })];
function create(patch = {}) {
  const react = mock(), b = new DataTableBehavior(react);
  b.configure({ columns, rows, locale: 'en', ...patch });
  return { b, events: () => react.mock.calls.flat().filter(Boolean) };
}
const ids = (b: DataTableBehavior) => b.visible.map((r) => r.id);

test('columns: label from the key, numbers at the end, sortable by default', () => {
  expect(columns[1]).toEqual({ key: 'price', label: 'price', sortable: true, type: 'number', align: 'end' });
  expect(columns[2]!.sortable).toBe(false);
});

test('sorts text in the order of the language, numbers by value, empty values last, stable', () => {
  const { b, events } = create();
  b.sortBy('name');
  expect(ids(b)).toEqual(['d', 'b', 'a', 'c', 'e']);
  b.sortBy('name');
  expect(ids(b)).toEqual(['e', 'c', 'a', 'b', 'd']);
  b.sortBy('price');
  expect(ids(b)).toEqual(['d', 'a', 'e', 'b', 'c']);
  b.sortBy('price');
  expect(ids(b)).toEqual(['b', 'a', 'e', 'd', 'c']);
  b.sortBy('id');
  expect(b.state.sort).toEqual({ key: 'price', direction: 'descending' });
  expect(events()).toEqual(['sort', 'sort', 'sort', 'sort']);
});

test('pages: shows a page of the sorted rows, stays within the pages, a new sort order starts on the first page', () => {
  const { b, events } = create({ pageSize: 2 });
  expect([b.pages, ids(b)]).toEqual([3, ['a', 'b']]);
  b.goTo(2);
  expect([b.first, ids(b)]).toEqual([4, ['e']]);
  b.goTo(9);
  b.sortBy('price');
  expect([b.state.page, ids(b)]).toEqual([0, ['d', 'a']]);
  expect(events()).toEqual(['page', 'sort']);
});

test('manual: does not sort or page, reports them, counts total', () => {
  const { b, events } = create({ manual: true, pageSize: 2, total: 40 });
  b.sortBy('price');
  b.goTo(3);
  expect([ids(b), b.count, b.pages, b.state.page]).toEqual([['a', 'b'], 40, 20, 3]);
  expect(events()).toEqual(['sort', 'page']);
});

test('single: selecting replaces the selection, reports only changes', () => {
  const { b, events } = create({ selectable: 'single' });
  b.select(0); b.select(1); b.select(1);
  expect(b.state.values).toEqual(['b']);
  expect(events()).toEqual(['input', 'change', 'input', 'change']);
  b.configure({ values: ['a', 'b'] });
  expect(b.state.values).toEqual(['a']);
});

test('multiple: toggles rows, select all and none, the header knows some', () => {
  const { b } = create({ selectable: 'multiple', values: ['x'] });
  expect([b.offset, b.columnCount, b.all]).toEqual([1, 4, false]);
  b.select(0); b.select(2);
  expect([b.state.values, b.all]).toEqual([['x', 'a', 'c'], 'mixed']);
  b.selectAll();
  expect(b.all).toBe(true);
  b.selectAll();
  expect(b.state.values).toEqual(['x']);
});

test('none: rows are not selectable', () => {
  const { b, events } = create();
  b.select(0); b.selectAll();
  expect([b.state.values, events()]).toEqual([[], []]);
});

test('moves the active cell within the grid, activate acts on it', () => {
  const { b } = create({ selectable: 'multiple' });
  expect(b.state.active).toEqual({ row: -1, column: 0 });
  b.activate();
  expect(b.all).toBe(true);
  b.move(0, 1);
  b.activate();
  expect(b.state.sort).toEqual({ key: 'name', direction: 'ascending' });
  b.move(Infinity, Infinity);
  expect(b.state.active).toEqual({ row: 4, column: 3 });
  b.activate();
  expect(b.state.values).not.toContain('e');
  b.configure({ rows: rows.slice(0, 2) });
  expect(b.state.active).toEqual({ row: 1, column: 3 });
});

test('rows without a key are identified by their index', () => {
  const { b } = create({ rows: [{ name: 'x' }, { name: 'y' }], selectable: 'single' });
  b.select(1);
  expect(b.state.values).toEqual(['1']);
});

test('disabled: does not react', () => {
  const { b, events } = create({ disabled: true, selectable: 'multiple', pageSize: 2 });
  b.sortBy('name'); b.goTo(1); b.select(0); b.selectAll(); b.move(1);
  expect([b.state.sort, b.state.page, b.state.values, b.state.active.row, events()]).toEqual([null, 0, [], -1, []]);
});
