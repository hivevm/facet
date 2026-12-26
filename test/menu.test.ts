import { expect, mock, test } from 'bun:test';
import { MenuBehavior } from '../components/others/menu/behavior';

const item = (label: string, disabled = false) => ({ value: label.toLowerCase(), label, group: '', disabled });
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
