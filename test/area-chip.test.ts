import { expect, mock, test } from 'bun:test';
import { AreaChipBehavior } from '../components/controls/area-chip/behavior';
import { fold } from '../components/controls/field-option/behavior';

const option = (label: string) => ({ value: fold(label), label, group: '', disabled: false });
function create(config: Parameters<AreaChipBehavior['configure']>[0] = {}) {
  const react = mock(), b = new AreaChipBehavior(react);
  b.configure({ options: ['English', 'French', 'German', 'Italian'].map(option), ...config });
  return { b, events: () => react.mock.calls.flat().filter(Boolean) };
}

test('always several values, also when the configuration asks for one', () => {
  const { b } = create({ multiple: false } as never);
  expect(b.state.multiple).toBe(true);
  b.configure({ values: ['german', 'english'] });
  expect(b.state.values).toEqual(['english', 'german']);
});

test('choosing adds a value, empties the input and keeps the list open', () => {
  const { b, events } = create();
  b.input('fre');
  b.select();
  expect([b.state.values, b.state.text, b.state.open, events()]).toEqual([['french'], '', true, ['input', 'change']]);
  b.input('ger');
  b.select();
  expect(b.labels).toEqual(['French', 'German']);
});

test('removing a chip reports a change', () => {
  const { b, events } = create({ values: ['english', 'german'] });
  b.remove('english');
  expect([b.state.values, events()]).toEqual([['german'], ['input', 'change']]);
});

test('with free, Enter adds a typed value of its own; without, it stays an error in the input', () => {
  const { b } = create({ free: true });
  b.input('Klingon');
  expect(b.take()).toBe(true);
  expect(b.state.values).toEqual(['Klingon']);
  const other = create().b;
  other.input('Klingon');
  expect(other.take()).toBe(false);
  other.commit();
  expect([other.state.values, other.state.error]).toEqual([[], { code: 'notInList' }]);
});
