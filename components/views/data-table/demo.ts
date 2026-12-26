import type { DataTableElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

const table = create<DataTableElement>();
Object.assign(table, {
  label: 'Orders', sortKey: 'customer',
  columns: [
    { key: 'id', label: 'Order', sortable: false }, { key: 'customer', label: 'Customer' },
    { key: 'items', label: 'Items', type: 'number' }, { key: 'total', label: 'Total (€)', type: 'number' },
  ],
  rows: [
    { id: 'A-1001', customer: 'Lisbon Bakery', items: 12, total: 248.5 },
    { id: 'A-1002', customer: 'Oslo Books', items: 3, total: 61.2 },
    { id: 'A-1003', customer: 'Kyoto Tea House', items: 27, total: 1320 },
    { id: 'A-1004', customer: 'Atelier Rome', items: 8, total: 415.9 },
    { id: 'A-1005', customer: 'Seoul Cycles', items: 1, total: 1899 },
  ],
});
demo(table, () => {
  table.selectable = checked('multiple') ? 'multiple' : checked('single') ? 'single' : 'none';
  table.pageSize = checked('pages') ? 3 : 0;
});
