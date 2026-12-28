import { expect, mock, test } from 'bun:test';
import { MenuBehavior, type MenuItem } from '../components/others/menu/behavior';

const item = (label: string, disabled = false, more: Partial<MenuItem> = {}): MenuItem => (
  { value: label.toLowerCase(), label, group: '', disabled, supporting: '', check: '', checked: false, keepOpen: false, items: null, ...more });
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

/** Model, with a submenu Effort of three levels, the first disabled; then View with two items that keep the menu open. */
function nested() {
  const react = mock(), b = new MenuBehavior(react);
  const effort = [item('Low', true, { check: 'single' }), item('Medium', false, { check: 'single', checked: true }), item('High', false, { check: 'single' })];
  b.configure({ options: [item('Rename'), item('Effort', false, { items: effort }), item('Wrap', false, { check: 'multiple', keepOpen: true })] });
  return { b, effort, actions: () => react.mock.calls.filter(([r]) => r) };
}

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
