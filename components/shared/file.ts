/**
 * Files of a form, chosen or dropped: file area and file field. State, actions and reactions.
 * Without Lit, without DOM: files are described by name, size and type, the binding keeps the File
 * objects. The checks and when a problem is shown: CheckedBehavior in field.ts, as in every field.
 */
import { CheckedBehavior, type CheckedState } from './field';
import type { Problem } from './problem';

/** What the behavior needs to know of a file. A File has all of it. */
export interface FileInfo { name: string; size: number; type: string }

export interface FileState<F extends FileInfo = FileInfo> extends CheckedState {
  /** Chosen files, in the order they were added. */
  files: F[];
  /**
   * Like the attribute of a native file input: extensions and types, separated by commas, for
   * example ".pdf, image/*". Empty: every file.
   */
  accept: string;
  multiple: boolean;
  /** Largest size of a file in bytes. 0: no limit. */
  maxSize: number;
  /** Writes the sizes. */
  locale: string;
  /** Why files were not added the last time. Cleared by the next change. */
  rejected: Problem | null;
}
export type Reaction = 'input' | 'change';
export type FileConfig<F extends FileInfo = FileInfo> = Pick<FileState<F>, 'files' | 'accept' | 'multiple' | 'maxSize' | 'locale' | 'required' | 'disabled' | 'customError'>;

const UNITS = [['byte', 1], ['kilobyte', 1e3], ['megabyte', 1e6], ['gigabyte', 1e9]] as const;
const known = (locale: string) => { try { return !!Intl.getCanonicalLocales(locale)[0]; } catch { return false; } };

/**
 * Size in the largest unit below it, for example 2.4 MB. Units of 1000 bytes, as browsers and
 * operating systems show them.
 */
export function formatSize(bytes: number, locale = 'en'): string {
  const [unit, factor] = [...UNITS].reverse().find(([, f]) => bytes >= f) ?? UNITS[0];
  return new Intl.NumberFormat(known(locale) ? locale : 'en', { style: 'unit', unit, unitDisplay: 'short', maximumFractionDigits: factor === 1 ? 0 : 1 }).format(bytes / factor);
}

/**
 * Whether a file fits accept: an extension (.pdf), a type (application/pdf) or a group of types
 * (image/*).
 */
export function accepts(accept: string, { name, type }: FileInfo): boolean {
  const tokens = accept.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
  const lower = name.toLowerCase(), kind = type.toLowerCase();
  return !tokens.length || tokens.some((t) => (t.startsWith('.') ? lower.endsWith(t) : t.endsWith('/*') ? kind.startsWith(t.slice(0, -1)) : kind === t));
}

const same = (a: FileInfo, b: FileInfo) => a.name === b.name && a.size === b.size && a.type === b.type;

export class FileBehavior<F extends FileInfo = FileInfo> extends CheckedBehavior<FileState<F>> {
  constructor(notify?: (reaction?: Reaction) => void) {
    super({ files: [], accept: '', multiple: false, maxSize: 0, locale: 'en', required: false, disabled: false, touched: false, customError: '', rejected: null, error: null }, notify);
  }

  configure(patch: Partial<FileConfig<F>>) {
    if (patch.files) patch.files = [...patch.files];
    this.update(patch);
  }

  /**
   * Adds files that fit accept and the size limit. Without multiple, one file replaces the chosen
   * one. The same file is not added twice.
   */
  add(files: readonly F[]) {
    const { disabled, multiple, accept, maxSize, locale } = this.state;
    if (disabled || !files.length) return;
    if (!multiple && files.length > 1) return this.reject({ code: 'oneFile' });
    let rejected: Problem | null = null;
    const fitting = files.filter((file) => {
      if (!accepts(accept, file)) rejected ??= { code: 'fileType', name: file.name };
      else if (maxSize > 0 && file.size > maxSize) rejected ??= { code: 'fileSize', name: file.name, limit: formatSize(maxSize, locale) };
      else return true;
      return false;
    });
    const before = this.state.files;
    const next = multiple ? [...before, ...fitting.filter((f, i) => !before.some((b) => same(b, f)) && fitting.findIndex((g) => same(g, f)) === i)] : fitting.length ? fitting : before;
    const changed = next.length !== before.length || next.some((f, i) => f !== before[i]);
    this.update({ files: next, rejected, touched: true });
    if (changed) this.changed();
  }

  remove(index: number) {
    if (this.state.disabled || !this.state.files[index]) return;
    this.update({ files: this.state.files.filter((_, i) => i !== index), rejected: null, touched: true });
    this.changed();
  }

  /** Whether there is a file to remove. */
  get canClear(): boolean { return !this.state.disabled && this.state.files.length > 0; }

  /** Removes every file, as a change of the user. */
  clear() {
    if (!this.canClear) return;
    this.update({ files: [], rejected: null, touched: true });
    this.changed();
  }

  /** The field is left. */
  commit() { if (!this.state.disabled) this.update({ touched: true }); }

  reset() { this.update({ files: [], rejected: null, touched: false }); }

  protected get empty() { return !this.state.files.length; }
  /** Files that were not added, for example of another type. */
  protected invalid() { return this.state.rejected; }
  /** Shown at once: nothing else tells that a file was not added. */
  protected get urgent() { return super.urgent || !!this.state.rejected; }

  private reject(problem: Problem) { this.update({ rejected: problem, touched: true }); }

  private changed() {
    this.notify('input');
    this.notify('change');
  }
}
