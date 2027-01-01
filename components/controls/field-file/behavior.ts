/**
 * State, actions and reactions. Without Lit, without DOM. Choosing, checking and clearing:
 * shared/file.ts, shared with the file area.
 */
import { FileBehavior, type FileConfig, type FileInfo, type FileState } from '../../shared/file';

export { formatSize, type FileInfo, type Reaction } from '../../shared/file';
export type FieldFileState<F extends FileInfo = FileInfo> = FileState<F>;
/** Like the file area, without multiple: a file field takes one file. */
export type FieldFileConfig<F extends FileInfo = FileInfo> = Omit<FileConfig<F>, 'multiple'>;

export class FieldFileBehavior<F extends FileInfo = FileInfo> extends FileBehavior<F> {
  /** Always one file. A new one replaces it, several at once are an error. */
  configure(patch: Partial<FieldFileConfig<F>>) { super.configure({ ...patch, multiple: false }); }

  /** The chosen file. */
  get file(): F | null { return this.state.files[0] ?? null; }
}
