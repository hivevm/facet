/** State, actions and reactions. Without Lit, without DOM. Choosing, checking and removing files: shared/file.ts, shared with the file field. */
import { FileBehavior, type FileConfig, type FileInfo, type FileState } from '../../shared/file';

export { accepts, formatSize, type FileInfo, type Reaction } from '../../shared/file';
export type FileAreaState<F extends FileInfo = FileInfo> = FileState<F>;
export type FileAreaConfig<F extends FileInfo = FileInfo> = FileConfig<F>;

export class FileAreaBehavior<F extends FileInfo = FileInfo> extends FileBehavior<F> {}
