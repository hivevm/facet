/** What the general field knows of the components it creates, without a browser. */
import { expect, test } from 'bun:test';
import { allowed, emptied, grouped, read, startsWithText, typeInfo, written } from '../components/controls/field/behavior';

const isFile = (value: unknown) => value === 'FILE';

// Verifies: CMP-field-by-type
test('a tag comes from the table alone: without a type text, and nothing for an unknown one', () => {
  expect([undefined, null, '', 'text'].map((type) => typeInfo(type)?.tag)).toEqual(Array(4).fill('h5-field-text'));
  expect(['date-range', 'select', 'area-file'].map((type) => typeInfo(type)?.tag)).toEqual(['h5-field-date-range', 'h5-select', 'h5-area-file']);
  expect(['script', 'h5-field-text', 'field-text', 'Text', 'constructor', '__proto__', 'toString'].map((type) => typeInfo(type))).toEqual(Array(7).fill(undefined));
});

// Verifies: CMP-field-by-type
test('a value of the kind of the type is written and read as it is; another counts as none', () => {
  const cases = [
    ['text', {}, 'a', { value: 'a' }], ['range', {}, { start: '2025-05-14', end: '2025-05-18' }, { start: '2025-05-14', end: '2025-05-18' }],
    ['options', {}, 'a', { value: 'a' }], ['options', { multiple: true }, ['a', 'b'], { values: ['a', 'b'] }],
    ['texts', {}, ['a'], { value: ['a'] }], ['file', {}, 'FILE', { file: 'FILE' }], ['file', {}, null, { file: null }], ['files', {}, ['FILE'], { files: ['FILE'] }],
  ] as const;
  for (const [kind, control, value, properties] of cases) {
    expect(written(kind, value, control, isFile)).toEqual(properties as never);
    expect(read(kind, { ...control, ...properties })).toEqual(value);
  }
  expect(written('range', { start: '2025-05-14' }, {}, isFile)).toEqual({ start: '2025-05-14', end: '' });
  const wrong = [
    ['text', {}, 5], ['text', {}, null], ['text', {}, ['a']], ['range', {}, '2025-05-14'], ['range', {}, { start: 1 }], ['options', {}, ['a']],
    ['options', { multiple: true }, 'a'], ['texts', {}, 'a'], ['texts', {}, [1]], ['file', {}, 'a.txt'], ['files', {}, 'FILE'], ['files', {}, ['a.txt']],
  ] as const;
  expect(wrong.map(([kind, control, value]) => written(kind, value, control, isFile))).toEqual(wrong.map(() => undefined));
  expect((['text', 'range', 'options', 'texts', 'file', 'files'] as const).map((kind) => emptied(kind, {})))
    .toEqual([{ value: '' }, { start: '', end: '' }, { value: '' }, { value: [] }, { file: null }, { files: [] }]);
  expect([startsWithText('text', {}), startsWithText('options', {}), startsWithText('options', { multiple: true }), startsWithText('texts', {}), startsWithText('range', {})])
    .toEqual([true, true, false, false, false]);
});

// Verifies: CMP-field-by-type
test('settings reach only what the component declares, and nothing the general field has itself', () => {
  const declared = (name: string) => ['min', 'step', 'label', 'value', 'start', 'files'].includes(name);
  const data = JSON.parse('{ "min": 0, "step": 5, "innerHTML": "<img>", "onclick": "x", "style": "x", "label": "x", "value": "x", "start": "x", "files": "x", "__proto__": { "min": 1 }, "constructor": 1 }');
  expect(allowed(data, declared)).toEqual({ min: 0, step: 5 });
  expect([null, undefined, 'min', ['min'], 5].map((settings) => allowed(settings, declared))).toEqual([{}, {}, {}, {}, {}]);
});

// Verifies: CMP-field-by-type
test('options: those of one group that follow each other stand together, and a wrong entry is left out', () => {
  expect(grouped([{ value: 'a', label: 'A' }, { value: 'b', group: 'G' }, { value: 3, group: 'G', disabled: true }, null, 'x', {}, { value: { toString: 1 } }, { value: 'd' }])).toEqual([
    { group: '', options: [{ value: 'a', label: 'A', group: '', disabled: false }] },
    { group: 'G', options: [{ value: 'b', label: 'b', group: 'G', disabled: false }, { value: '3', label: '3', group: 'G', disabled: true }] },
    { group: '', options: [{ value: 'd', label: 'd', group: '', disabled: false }] },
  ]);
  expect([undefined, null, 'abc'].map(grouped)).toEqual([[], [], []]);
});
