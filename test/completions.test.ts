import { expect, test } from 'bun:test';
import { CompletionsBehavior } from '../components/shared/completions';

const option = (value: string, disabled = false) => ({ value, label: value, group: '', disabled });
const OPTIONS = [option('/clear', true), option('/compact'), option('/config')];

// Verifies: CMP-text-completions-and-suggestion
test('the list shows after an input in the focused field and with an option, the first enabled one marked', () => {
  const b = new CompletionsBehavior();
  b.configure({ options: OPTIONS });
  b.typed();
  expect(b.state.open).toBe(false);
  b.focus(true);
  expect(b.state.open).toBe(false);
  b.typed();
  expect(b.state).toMatchObject({ open: true, active: 1 });
  b.configure({ options: [] });
  expect(b.state).toMatchObject({ open: false, active: -1 });
  b.configure({ options: OPTIONS, disabled: true });
  expect(b.state.open).toBe(false);
  b.configure({ disabled: false });
  expect(b.state.open).toBe(true);
  b.focus(false);
  expect(b.state.open).toBe(false);
});

// Verifies: CMP-text-completions-and-suggestion
test('the mark moves and stops at both ends; new options mark the first one again', () => {
  const b = new CompletionsBehavior();
  b.configure({ options: OPTIONS });
  b.focus(true);
  b.typed();
  b.move(1);
  expect(b.state.active).toBe(2);
  b.move(10);
  expect(b.state.active).toBe(2);
  b.configure({ options: [...OPTIONS] });
  expect(b.state.active).toBe(2);
  b.configure({ options: [option('/compact'), option('/cost')] });
  expect(b.state.active).toBe(0);
});

// Verifies: CMP-text-completions-and-suggestion
test('taking gives the value of the option marked or pressed; Escape, a taken option and the focus close until the next input', () => {
  const b = new CompletionsBehavior();
  b.configure({ options: OPTIONS });
  expect(b.take()).toBeNull();
  b.focus(true);
  b.typed();
  expect(b.take()).toBe('/compact');
  expect(b.take(2)).toBe('/config');
  expect(b.take(0)).toBeNull();
  b.dismiss();
  expect(b.state.open).toBe(false);
  expect(b.take()).toBeNull();
  b.typed();
  expect(b.state).toMatchObject({ open: true, active: 1 });
  b.focus(false);
  b.focus(true);
  expect(b.state.open).toBe(false);
});
