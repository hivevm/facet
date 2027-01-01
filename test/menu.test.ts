import { expect, mock, test } from 'bun:test';
import { MenuBehavior, towards, type MenuItem } from '../components/widgets/menu/behavior';

const item = (label: string, disabled = false, more: Partial<MenuItem> = {}): MenuItem => (
  { value: label.toLowerCase(), label, group: '', disabled, supporting: '', end: '', shortcut: '', key: label, check: '', checked: false, keepOpen: false, items: null, ...more });
function create() {
  const react = mock(), b = new MenuBehavior(react);
  b.configure({ options: [item('Undo', true), item('Cut'), item('Copy'), item('Paste')] });
  return { b, actions: () => react.mock.calls.filter(([r]) => r) };
}

test('choose closes first, then reports the value', () => {
  const states: boolean[] = [];
  const b: MenuBehavior = new MenuBehavior((reaction) => { if (reaction) states.push(b.state.open); });
  b.configure({ options: [item('Cut')] });
  b.open(); b.choose();
  expect(states).toEqual([false]);
});

test('the same item can be chosen again', () => {
  const { b, actions } = create();
  b.open(); b.choose(); b.open(); b.choose(1);
  expect(actions()).toEqual([['action', 'cut'], ['action', 'cut']]);
});

test('opens at the first selectable item, always', () => {
  const { b } = create();
  b.open(); b.move(Infinity); b.choose(); b.open();
  expect(b.state.active).toBe(1);
});

test('disabled items, a closed menu and closing report nothing', () => {
  const { b, actions } = create();
  b.choose(1);
  b.open(); b.choose(0);
  expect(b.state.open).toBe(true);
  b.close();
  expect(actions()).toEqual([]);
});

test('disabled or without items: does not open, closes when it becomes so', () => {
  const { b } = create();
  b.open(); b.configure({ disabled: true });
  expect(b.state.open).toBe(false);
  b.open();
  expect(b.state.open).toBe(false);
  b.configure({ disabled: false }); b.open(); b.configure({ options: [] });
  expect(b.state.open).toBe(false);
});

/**
 * Model, with a submenu Effort of three levels, the first disabled; then View with two items that
 * keep the menu open.
 */
function nested() {
  const react = mock(), b = new MenuBehavior(react);
  const effort = [item('Low', true, { check: 'single' }), item('Medium', false, { check: 'single', checked: true }), item('High', false, { check: 'single' })];
  b.configure({ options: [item('Rename'), item('Effort', false, { items: effort }), item('Wrap', false, { check: 'multiple', keepOpen: true })] });
  return { b, effort, actions: () => react.mock.calls.filter(([r]) => r) };
}

// Verifies: CMP-menu-items-and-submenus
test('a submenu opens at its first selectable item and closes back to its item', () => {
  const { b } = nested();
  b.open(); b.move(1);
  b.expand();
  expect(b.state.submenus).toHaveLength(1);
  expect(b.state.submenus[0]!.active).toBe(1);
  expect(b.focused?.label).toBe('Medium');
  expect(b.collapse()).toBe(true);
  expect(b.state.submenus).toEqual([]);
  expect(b.focused?.label).toBe('Effort');
  expect(b.collapse()).toBe(false);
  expect(b.state.open).toBe(true);
});

test('choosing an item with a submenu opens it and reports nothing', () => {
  const { b, actions } = nested();
  b.open(); b.choose(1);
  expect(b.state.submenus).toHaveLength(1);
  expect(actions()).toEqual([]);
});

test('moving and searching stay in the open submenu', () => {
  const { b } = nested();
  b.open(); b.choose(1);
  b.move(1);
  expect(b.focused?.label).toBe('High');
  b.move(-Infinity);
  expect(b.focused?.label).toBe('Medium');
  b.search('h', 0);
  expect(b.focused?.label).toBe('High');
  expect(b.state.active).toBe(1);
});

test('an item in a submenu closes the whole menu and reports its value', () => {
  const { b, actions } = nested();
  b.open(); b.choose(1); b.choose(2, 1);
  expect(actions()).toEqual([['action', 'high']]);
  expect([b.state.open, b.state.submenus]).toEqual([false, []]);
});

test('an item of a group that keeps the menu open reports, and the menu stays', () => {
  const { b, actions } = nested();
  b.open(); b.choose(2);
  expect(actions()).toEqual([['action', 'wrap']]);
  expect(b.state.open).toBe(true);
});

test('a click on an item of an outer level closes the submenus below it', () => {
  const { b } = nested();
  b.open(); b.choose(1);
  b.focus(0, 0);
  expect([b.state.active, b.state.submenus]).toEqual([0, []]);
});

test('new items keep an open submenu, for example after the page checked an item', () => {
  const { b, effort } = nested();
  b.open(); b.choose(1); b.move(1);
  const checked = effort.map((e) => ({ ...e, checked: e.label === 'High' }));
  b.configure({ options: [item('Rename'), item('Effort', false, { items: checked }), item('Wrap')] });
  expect(b.state.submenus).toHaveLength(1);
  expect(b.state.submenus[0]!.options[2]!.checked).toBe(true);
  expect(b.focused?.label).toBe('High');
  b.configure({ options: [item('Rename'), item('Effort')] });
  expect(b.state.submenus).toEqual([]);
});

test('a disabled submenu, or one without a selectable item, does not open', () => {
  const b = new MenuBehavior();
  b.configure({ options: [item('A', false, { items: [item('x', true)] }), item('B', true, { items: [item('y')] })] });
  b.open(); b.expand();
  expect(b.state.submenus).toEqual([]);
  b.choose(1);
  expect(b.state.submenus).toEqual([]);
});

// Verifies: CMP-menu-items-and-submenus
test('the pointer makes an item active, and resting on it shows its submenu without the keyboard (CMP-menu-items-and-submenus)', () => {
  const { b, actions } = nested();
  b.open();
  b.point(0, 1);
  expect(b.focused?.label).toBe('Effort');
  b.peek(0);
  expect(b.state.submenus).toEqual([{ options: expect.any(Array), active: -1 }]);
  expect(b.focused?.label).toBe('Effort');
  b.peek(0);
  expect(b.state.submenus).toHaveLength(1);
  // A click, Enter or the arrow moves the keyboard into it.
  b.expand();
  expect(b.focused?.label).toBe('Medium');
  expect(actions()).toEqual([]);
});

test('Enter on an item with a shown submenu moves the keyboard into it, the arrows close it and move on', () => {
  const { b } = nested();
  b.open(); b.point(0, 1); b.peek(0);
  b.choose();
  expect(b.focused?.label).toBe('Medium');
  b.point(0, 1);
  expect(b.state.submenus[0]!.active).toBe(-1);
  expect(b.focused?.label).toBe('Effort');
  b.move(1);
  expect(b.state.submenus).toEqual([]);
  expect(b.focused?.label).toBe('Wrap');
});

test('the pointer in a shown submenu takes the keyboard there, on another item of the level it closes', () => {
  const { b } = nested();
  b.open(); b.point(0, 1); b.peek(0);
  b.point(1, 2);
  expect(b.focused?.label).toBe('High');
  b.point(1, 0);
  expect(b.focused?.label).toBe('High');
  b.point(0, 2);
  expect(b.state.submenus).toEqual([]);
  expect(b.focused?.label).toBe('Wrap');
  b.peek(0);
  expect(b.state.submenus).toEqual([]);
});

test('Escape closes a shown submenu, the keyboard stays on its item; new items keep it shown', () => {
  const { b, effort } = nested();
  b.open(); b.point(0, 1); b.peek(0);
  b.configure({ options: [item('Rename'), item('Effort', false, { items: [...effort] }), item('Wrap')] });
  expect(b.state.submenus[0]!.active).toBe(-1);
  expect(b.collapse()).toBe(true);
  expect(b.state.submenus).toEqual([]);
  expect(b.focused?.label).toBe('Effort');
});

test('a closed menu, or a level that is not open, ignores the pointer', () => {
  const { b } = nested();
  b.point(0, 1); b.peek(0);
  expect(b.state.open).toBe(false);
  b.open(); b.point(2, 0); b.peek(1);
  expect(b.state.submenus).toEqual([]);
  expect(b.focused?.label).toBe('Rename');
});

test('the way toward a submenu is the triangle to its near edge', () => {
  const from = { x: 100, y: 50 }, a = { x: 200, y: 0 }, b = { x: 200, y: 200 };
  expect(towards({ x: 150, y: 60 }, from, a, b)).toBe(true);
  expect(towards({ x: 150, y: 150 }, from, a, b)).toBe(false);
  expect(towards({ x: 90, y: 50 }, from, a, b)).toBe(false);
  // Right to left: the submenu is on the other side.
  expect(towards({ x: 50, y: 60 }, from, { x: 0, y: 0 }, { x: 0, y: 200 })).toBe(true);
});

// Verifies: CMP-menu-items-and-submenus
test('a shortcut chooses its item in the list that has the keyboard, letters in either case', () => {
  const react = mock(), b = new MenuBehavior(react);
  const effort = [item('Low', false, { shortcut: 'l' }), item('High', false, { shortcut: '1' })];
  b.configure({ options: [item('Rename', false, { shortcut: 'R' }), item('Effort', false, { items: effort, shortcut: 'e' }), item('Remove', false, { shortcut: 'r' })] });
  b.open();
  expect(b.shortcut('r')).toBe(true);
  expect(react.mock.calls.filter(([r]) => r)).toEqual([['action', 'rename']]);
  b.open();
  expect(b.shortcut('E')).toBe(true);
  expect(b.state.submenus.map((s) => s.options)).toEqual([effort]);
  // In the submenu the keys are those of its items: the r of the menu around it is none here.
  expect(b.shortcut('r')).toBe(false);
  expect(b.shortcut('L')).toBe(true);
  expect(react.mock.calls.filter(([r]) => r)).toEqual([['action', 'rename'], ['action', 'low']]);
  expect(b.state.open).toBe(false);
});

// Verifies: CMP-menu-items-and-submenus
test('the shortcut of a disabled item does nothing and does not search; a closed menu takes none', () => {
  const react = mock(), b = new MenuBehavior(react);
  // A search would go to Copy.
  b.configure({ options: [item('Cut'), item('Paste', true, { shortcut: 'c' }), item('Copy')] });
  expect(b.shortcut('c')).toBe(false);
  b.open();
  expect(b.shortcut('c')).toBe(true);
  expect(b.state).toMatchObject({ open: true, active: 0 });
  expect(react.mock.calls.filter(([r]) => r)).toEqual([]);
});

// Verifies: CMP-menu-items-and-submenus
test('the keyboard stays on its item by key when items come before it, also in a submenu', () => {
  const { b, effort } = nested();
  b.open(); b.move(1); b.expand(); b.move(1);
  expect([b.state.active, b.state.submenus[0]!.active]).toEqual([1, 2]);
  const more = [item('Max', false, { check: 'single' }), ...effort];
  b.configure({ options: [item('Status', true, { kind: 'line' }), item('Copy'), item('Rename'), item('Effort', false, { items: more }), item('Wrap')] });
  expect(b.state.options[b.state.active]!.label).toBe('Effort');
  expect(b.state.submenus[0]!.options[b.state.submenus[0]!.active]!.label).toBe('High');
  // Its item gone: the first item has the keyboard, not the one that came after it.
  b.configure({ options: [item('Status', true, { kind: 'line' }), item('Copy'), item('Rename'), item('Effort', false, { items: [item('Max'), item('Medium'), item('Low'), item('Ultra')] }), item('Wrap')] });
  expect(b.state.submenus[0]!.active).toBe(0);
  b.configure({ options: [item('Status', true, { kind: 'line' }), item('Copy'), item('Rename'), item('Wrap')] });
  expect([b.state.open, b.state.active]).toEqual([true, 1]);
});

// Verifies: CMP-menu-items-and-submenus
test('a menu of lines alone opens without an item that has the keyboard; one of a separator alone does not', () => {
  const b = new MenuBehavior();
  b.configure({ options: [item('Sep', true, { kind: 'separator' })] });
  b.open();
  expect(b.state.open).toBe(false);
  b.configure({ options: [item('Reading…', true, { kind: 'line' })] });
  b.open();
  expect(b.state).toMatchObject({ open: true, active: -1 });
  b.configure({ options: [] });
  expect(b.state.open).toBe(false);
});
