/**
 * What `h5-field` knows of the components it creates: the tag of a type, and where that component
 * keeps its value. Without Lit, without DOM.
 */

/** Where a component keeps its value, and of what kind it is. */
type Kind = 'text' | 'range' | 'options' | 'values' | 'texts' | 'file' | 'files';
export interface TypeInfo { tag: string; kind: Kind }

/** Every type. A tag comes from here alone, never from the text of `type` (CMP-field-by-type §2) */
export const TYPES = {
  'text': { tag: 'h5-field-text', kind: 'text' },
  'number': { tag: 'h5-field-number', kind: 'text' },
  'date': { tag: 'h5-field-date', kind: 'text' },
  'date-range': { tag: 'h5-field-date-range', kind: 'range' },
  'time': { tag: 'h5-field-time', kind: 'text' },
  'color': { tag: 'h5-field-color', kind: 'text' },
  'option': { tag: 'h5-field-option', kind: 'options' },
  'file': { tag: 'h5-field-file', kind: 'file' },
  'select': { tag: 'h5-select', kind: 'options' },
  'area-text': { tag: 'h5-area-text', kind: 'text' },
  'area-chip': { tag: 'h5-area-chip', kind: 'values' },
  'area-checkbox': { tag: 'h5-area-checkbox', kind: 'texts' },
  'area-radio': { tag: 'h5-area-radio', kind: 'text' },
  'area-file': { tag: 'h5-area-file', kind: 'files' },
} as const satisfies Record<string, TypeInfo>;
export type FieldType = keyof typeof TYPES;

/** First and last day, in the format yyyy-mm-dd. */
export interface Range { start: string; end: string }
/** An option of a field that offers some. Without a label, its value is shown. */
export interface FieldOption { value: string; label?: string; group?: string; disabled?: boolean }

/** The properties of a component, by name. */
export type Properties = Record<string, unknown>;

/** The type of that name, text without one, nothing for a name that is none. */
export function typeInfo(name: string | null | undefined): TypeInfo | undefined {
  const type = name || 'text';
  return Object.hasOwn(TYPES, type) ? TYPES[type as FieldType] : undefined;
}

const record = (value: unknown): value is Properties => typeof value === 'object' && value !== null && !Array.isArray(value);
const list = (value: unknown, of: (entry: unknown) => boolean): value is unknown[] => Array.isArray(value) && value.every(of);
const text = (value: unknown): value is string => typeof value === 'string';

/** Whether the value is a list of texts there, and not one text. */
const several = (kind: Kind, control: Properties) => kind === 'texts' || kind === 'values' || (kind === 'options' && control.multiple === true);

/** The properties that give a component its value. Nothing where the value is not of its kind. */
export function written(kind: Kind, value: unknown, control: Properties, isFile: (value: unknown) => boolean): Properties | undefined {
  if (kind === 'file') return value === null || isFile(value) ? { file: value } : undefined;
  if (kind === 'files') return list(value, isFile) ? { files: [...value] } : undefined;
  if (kind === 'range') {
    if (!record(value)) return undefined;
    const { start = '', end = '' } = value;
    return text(start) && text(end) ? { start, end } : undefined;
  }
  if (several(kind, control)) return list(value, text) ? { [kind === 'texts' ? 'value' : 'values']: [...value] } : undefined;
  return text(value) ? { value } : undefined;
}

/** The properties that empty a component. */
export function emptied(kind: Kind, control: Properties): Properties {
  if (kind === 'file') return { file: null };
  if (kind === 'files') return { files: [] };
  if (kind === 'range') return { start: '', end: '' };
  if (!several(kind, control)) return { value: '' };
  return { [kind === 'texts' ? 'value' : 'values']: [] };
}

/** The value of a component as it is now. */
export function read(kind: Kind, control: Properties): unknown {
  if (kind === 'file') return control.file ?? null;
  if (kind === 'files') return [...control.files as unknown[]];
  if (kind === 'range') return { start: control.start, end: control.end };
  if (!several(kind, control)) return control.value;
  return [...control[kind === 'texts' ? 'value' : 'values'] as string[]];
}

/** Whether two values of a component are equal. */
export function equal(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((entry, i) => entry === b[i]);
  if (record(a) && record(b) && 'start' in a) return a.start === b.start && a.end === b.end;
  return a === b;
}

/** Whether the attribute `value` is the initial value of a component: one of a single text. */
export const startsWithText = (kind: Kind, control: Properties) => (kind === 'text' || kind === 'options') && !several(kind, control);

/**
 * The properties `h5-field` has itself, and those that hold the value of a component under another
 * name. `settings` does not reach them (CMP-field-by-type §6).
 */
const OWN = ['type', 'name', 'label', 'supporting', 'error', 'required', 'disabled', 'value', 'options', 'settings', 'values', 'start', 'end', 'file', 'files'];

/** The settings that a component takes: what it declares and `h5-field` does not have itself. */
export function allowed(settings: unknown, declared: (name: string) => boolean): Properties {
  if (!record(settings)) return {};
  return Object.fromEntries(Object.entries(settings).filter(([name]) => !OWN.includes(name) && declared(name)));
}

/** A text or a number as text, nothing for anything else. */
const word = (value: unknown) => (text(value) || typeof value === 'number' ? String(value) : undefined);

/** The options by group, in their order: those that follow each other in the same one together. */
export function grouped(options: unknown): { group: string; options: Required<FieldOption>[] }[] {
  const groups: { group: string; options: Required<FieldOption>[] }[] = [];
  for (const entry of Array.isArray(options) ? options : []) {
    if (!record(entry)) continue;
    const value = word(entry.value), group = word(entry.group) ?? '';
    if (value === undefined) continue;
    if (groups.at(-1)?.group !== group) groups.push({ group, options: [] });
    groups.at(-1)!.options.push({ value, label: word(entry.label) ?? value, group, disabled: entry.disabled === true });
  }
  return groups;
}
