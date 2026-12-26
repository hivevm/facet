import { expect, mock, test } from 'bun:test';
import { DialogBehavior } from '../components/containers/dialog/behavior';

function create() {
  const react = mock(), b = new DialogBehavior(react);
  return { b, closed: () => react.mock.calls.filter(([r]) => r === 'closed').length };
}

test('close keeps the value and reports it once', () => {
  const { b, closed } = create();
  b.show(); b.close('delete'); b.close();
  expect(b.state).toMatchObject({ open: false, returnValue: 'delete' });
  expect(closed()).toBe(1);
});

test('opening again forgets the last value', () => {
  const { b } = create();
  b.show(); b.close('delete'); b.show(); b.close();
  expect(b.state.returnValue).toBe('');
});

test('dismiss cancels, but not with alert', () => {
  const { b, closed } = create();
  b.show(); b.dismiss();
  expect([b.state.open, closed()]).toEqual([false, 1]);
  b.configure({ alert: true });
  b.show(); b.dismiss();
  expect([b.state.open, closed()]).toEqual([true, 1]);
});
