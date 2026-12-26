import { expect, mock, test } from 'bun:test';
import { TreeBehavior, type TreeItem } from '../components/views/tree/behavior';

const ITEMS: TreeItem[] = [
  { value: 'docs', label: 'Documents', children: [
    { value: 'cv', label: 'CV' },
    { value: 'tax', label: 'Taxes', children: [{ value: '2025', label: '2025' }, { value: '2026', label: '2026' }] },
  ] },
  { value: 'music', label: 'Music', disabled: true, children: [{ value: 'jazz', label: 'Jazz' }] },
  { value: 'photos', label: 'Photos', children: [] },
  { value: 'notes', label: 'Notes' },
];
function create(patch: Parameters<TreeBehavior['configure']>[0] = {}) {
  const react = mock(), b = new TreeBehavior(react);
  b.configure({ items: ITEMS, ...patch });
  return { b, events: () => react.mock.calls.flat().filter(Boolean) };
}
const visible = (b: TreeBehavior) => b.state.options.map((n) => n.label);
const active = (b: TreeBehavior) => b.state.options[b.state.active]?.label;

test('shows the nodes at the top and the children of expanded nodes, with level, position and size', () => {
  const { b } = create({ expanded: ['docs'] });
  expect(visible(b)).toEqual(['Documents', 'CV', 'Taxes', 'Music', 'Photos', 'Notes']);
  expect(b.state.options.map((n) => [n.level, n.position, n.size, n.parent])).toEqual([[1, 1, 4, -1], [2, 1, 2, 0], [2, 2, 2, 0], [1, 2, 4, -1], [1, 3, 4, -1], [1, 4, 4, -1]]);
  expect(b.state.options.map((n) => n.branch)).toEqual([true, false, true, true, true, false]);
  expect([b.state.open, active(b)]).toEqual([true, 'Documents']);
});

test('arrow right expands, then goes to the first child; arrow left collapses, then goes to the parent', () => {
  const { b, events } = create();
  b.inward();
  expect([visible(b).length, active(b), events()]).toEqual([6, 'Documents', ['toggle']]);
  b.inward();
  expect(active(b)).toBe('CV');
  b.move(1); b.inward(); b.inward();
  expect([active(b), b.state.expanded]).toEqual(['2025', ['docs', 'tax']]);
  b.outward();
  expect(active(b)).toBe('Taxes');
  b.outward();
  expect([active(b), b.state.expanded]).toEqual(['Taxes', ['docs']]);
});

test('collapsing a node with the active one inside makes the node active', () => {
  const { b } = create({ expanded: ['docs', 'tax'] });
  b.move(3);
  expect(active(b)).toBe('2025');
  b.collapse(0);
  expect([visible(b), active(b)]).toEqual([['Documents', 'Music', 'Photos', 'Notes'], 'Documents']);
});

test('disabled nodes are skipped and cannot be expanded, nor can their children be reached', () => {
  const { b, events } = create({ expanded: ['music'] });
  expect(visible(b)).toEqual(['Documents', 'Music', 'Jazz', 'Photos', 'Notes']);
  expect(b.state.options[2]!.disabled).toBe(true);
  b.move(1);
  expect(active(b)).toBe('Photos');
  b.toggle(1); b.select(2);
  expect([b.state.expanded, b.state.values, events()]).toEqual([['music'], [], []]);
});

test('* expands every sibling with children, typing searches the visible nodes', () => {
  const { b, events } = create();
  b.expandSiblings();
  expect([b.state.expanded, events()]).toEqual([['docs', 'photos'], ['toggle']]);
  b.search('t', 0);
  expect(active(b)).toBe('Taxes');
});

test('single: select replaces the value and reports input and change only when it changed', () => {
  const { b, events } = create({ expanded: ['docs'] });
  b.select(1); b.select(5); b.select(5);
  expect([b.state.values, b.value, events()]).toEqual([['notes'], 'notes', ['input', 'change', 'input', 'change']]);
  b.configure({ values: ['cv', 'notes'] });
  expect(b.state.values).toEqual(['cv']);
});

test('multiple: select toggles, values follow the order of the tree, also hidden ones', () => {
  const { b } = create({ multiple: true, expanded: ['docs'], values: ['2026', 'x'] });
  b.select(5); b.select(1);
  expect(b.state.values).toEqual(['cv', '2026', 'notes', 'x']);
  expect(b.selected).toEqual([1, 5]);
  b.select(1);
  expect(b.state.values).toEqual(['2026', 'notes', 'x']);
});

test('starts at the selected visible node', () => {
  const { b } = create({ values: ['notes'] });
  expect(active(b)).toBe('Notes');
});

test('required: shown after a selection or after leaving, own error first, reset clears', () => {
  const { b } = create({ required: true });
  expect([b.problem, b.state.error]).toEqual([{ code: 'required' }, null]);
  b.commit();
  expect(b.state.error).toEqual({ code: 'required' });
  b.select(0);
  expect(b.state.error).toBeNull();
  b.configure({ customError: 'Not allowed' });
  expect(b.state.error).toEqual({ code: 'custom', message: 'Not allowed' });
  b.configure({ customError: '' });
  b.reset(['notes']);
  expect(b.state).toMatchObject({ values: ['notes'], error: null, touched: false });
});

test('disabled: does not react', () => {
  const { b, events } = create({ disabled: true });
  b.select(0); b.expand(0); b.move(1); b.inward();
  expect([b.state.open, b.state.values, b.state.expanded, events()]).toEqual([false, [], [], []]);
});
