import { expect, mock, test } from 'bun:test';
import { FieldFileBehavior } from '../components/controls/field-file/behavior';

const file = (name: string, size = 100, type = '') => ({ name, size, type });
function create(config: Parameters<FieldFileBehavior['configure']>[0] = {}) {
  const react = mock(), b = new FieldFileBehavior(react);
  b.configure(config);
  return { b, events: () => react.mock.calls.flat().filter(Boolean) };
}

test('one file: a new one replaces it, several at once are an error', () => {
  const { b, events } = create();
  b.add([file('a.pdf')]);
  b.add([file('b.pdf')]);
  expect(b.file?.name).toBe('b.pdf');
  expect(events()).toEqual(['input', 'change', 'input', 'change']);
  b.add([file('c.pdf'), file('d.pdf')]);
  expect([b.file?.name, b.state.error]).toEqual(['b.pdf', { code: 'oneFile' }]);
});

// Verifies: CMP-fields-share-anatomy
test('never several files, also when the configuration asks for them', () => {
  const { b } = create({ multiple: true } as never);
  expect(b.state.multiple).toBe(false);
  b.configure({ files: [file('a.pdf'), file('b.pdf')] });
  b.add([file('c.pdf'), file('d.pdf')]);
  expect(b.state.error).toEqual({ code: 'oneFile' });
});

test('a file that does not fit is not taken, the chosen one stays', () => {
  const { b, events } = create({ accept: '.pdf', maxSize: 1000 });
  b.add([file('a.pdf')]);
  b.add([file('photo.png', 10, 'image/png')]);
  expect([b.file?.name, b.state.error]).toEqual(['a.pdf', { code: 'fileType', name: 'photo.png' }]);
  b.add([file('big.pdf', 5000)]);
  expect(b.state.error).toEqual({ code: 'fileSize', name: 'big.pdf', limit: '1 kB' });
  expect(events()).toEqual(['input', 'change']);
});

test('clear removes the file as a change, only with a file and when enabled', () => {
  const { b, events } = create();
  expect(b.canClear).toBe(false);
  b.clear();
  expect(events()).toEqual([]);
  b.add([file('a.pdf')]);
  expect(b.canClear).toBe(true);
  b.clear();
  expect([b.file, b.state.files, events()]).toEqual([null, [], ['input', 'change', 'input', 'change']]);
  b.configure({ files: [file('a.pdf')], disabled: true });
  b.clear();
  expect([b.canClear, b.file?.name]).toEqual([false, 'a.pdf']);
});

test('required: an error once the field is left without a file', () => {
  const { b } = create({ required: true });
  expect(b.state.error).toBeNull();
  b.commit();
  expect(b.state.error).toEqual({ code: 'required' });
  b.add([file('a.pdf')]);
  expect(b.state.error).toBeNull();
});
