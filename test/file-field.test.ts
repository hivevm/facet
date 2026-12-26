import { expect, mock, test } from 'bun:test';
import { FileFieldBehavior, accepts, formatSize } from '../components/controls/file-field/behavior';

const file = (name: string, size = 100, type = '') => ({ name, size, type });
function create(config: Parameters<FileFieldBehavior['configure']>[0] = {}) {
  const react = mock(), b = new FileFieldBehavior(react);
  b.configure(config);
  return { b, events: () => react.mock.calls.flat().filter(Boolean) };
}

test('accept: extensions, types and groups of types, without case', () => {
  const pdf = file('Report.PDF', 1, 'application/pdf'), png = file('photo.png', 1, 'image/png');
  expect([accepts('', pdf), accepts('.pdf', pdf), accepts('.pdf', png), accepts('image/*', png), accepts('image/*', pdf)]).toEqual([true, true, false, true, false]);
  expect([accepts('.doc, application/pdf', pdf), accepts(' IMAGE/PNG ', png), accepts('image/jpeg', png)]).toEqual([true, true, false]);
});

test('sizes in the largest unit below them, in the language of the page', () => {
  expect([formatSize(512), formatSize(1500), formatSize(2_400_000), formatSize(2_400_000, 'de')]).toEqual(['512 byte', '1.5 kB', '2.4 MB', '2,4 MB']);
});

test('without multiple, a file replaces the chosen one, several at once are an error', () => {
  const { b, events } = create();
  b.add([file('a.txt')]);
  b.add([file('b.txt')]);
  expect(b.state.files.map((f) => f.name)).toEqual(['b.txt']);
  expect(events()).toEqual(['input', 'change', 'input', 'change']);
  b.add([file('c.txt'), file('d.txt')]);
  expect([b.state.files.map((f) => f.name), b.state.error]).toEqual([['b.txt'], { code: 'oneFile' }]);
});

test('with multiple, files are added once and in order', () => {
  const { b, events } = create({ multiple: true });
  b.add([file('a.txt'), file('b.txt'), file('a.txt')]);
  b.add([file('b.txt'), file('c.txt')]);
  expect(b.state.files.map((f) => f.name)).toEqual(['a.txt', 'b.txt', 'c.txt']);
  b.add([file('a.txt')]);
  expect(events()).toHaveLength(4);
});

test('files that do not fit are not added, the first reason is shown at once and stays until the files change', () => {
  const { b, events } = create({ multiple: true, accept: '.pdf', maxSize: 1000 });
  b.add([file('a.txt'), file('big.pdf', 5000), file('ok.pdf')]);
  expect(b.state.files.map((f) => f.name)).toEqual(['ok.pdf']);
  expect(b.state.error).toEqual({ code: 'fileType', name: 'a.txt' });
  b.add([file('big.pdf', 5000)]);
  expect(b.state.error).toEqual({ code: 'fileSize', name: 'big.pdf', limit: '1 kB' });
  b.remove(0);
  expect([b.state.files, b.state.error]).toEqual([[], null]);
  expect(events()).toEqual(['input', 'change', 'input', 'change']);
});

test('required: shown after leaving or a change, own error first, reset empties', () => {
  const { b } = create({ required: true });
  expect([b.problem, b.state.error]).toEqual([{ code: 'required' }, null]);
  b.commit();
  expect(b.state.error).toEqual({ code: 'required' });
  b.add([file('a.txt')]);
  expect(b.state.error).toBeNull();
  b.configure({ customError: 'Virus found' });
  expect(b.state.error).toEqual({ code: 'custom', message: 'Virus found' });
  b.configure({ customError: '' });
  b.reset();
  expect(b.state).toMatchObject({ files: [], error: null, touched: false });
});

test('a disabled field takes and removes no files', () => {
  const { b, events } = create();
  b.add([file('a.txt')]);
  b.configure({ disabled: true });
  b.add([file('b.txt')]);
  b.remove(0);
  expect([b.state.files.map((f) => f.name), events()]).toEqual([['a.txt'], ['input', 'change']]);
});

test('the checks of every field: own error first, then files that were not added, then required; a refused file at once', () => {
  const b = new FileFieldBehavior();
  b.configure({ required: true, accept: '.pdf' });
  expect([b.problem, b.state.error]).toEqual([{ code: 'required' }, null]);
  b.add([{ name: 'a.txt', size: 1, type: 'text/plain' }]);
  expect(b.state.error).toEqual({ code: 'fileType', name: 'a.txt' });
  b.configure({ customError: 'Server' });
  expect(b.state.error).toEqual({ code: 'custom', message: 'Server' });
});
