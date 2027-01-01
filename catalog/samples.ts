/**
 * Data of the samples of the catalog that cannot be written in HTML: the nodes of a tree, files,
 * and the target of a theme editor. Fills every sample that asks for it on the start page, and on
 * the pages whose demo imports it.
 */
import type { TreeElement, TreeItem } from '../components/views/tree/element';
import type { FieldFileElement } from '../components/controls/field-file/element';
import type { AreaFileElement } from '../components/controls/area-file/element';
import type { ThemeEditorElement } from '../components/widgets/theme-editor/element';

/** Folders for the trees. */
export const FOLDERS: TreeItem[] = [
  { value: 'projects', label: 'Projects', children: [
    { value: 'website', label: 'Website', children: [{ value: 'design', label: 'Design' }, { value: 'content', label: 'Content' }] },
    { value: 'app', label: 'Mobile app', children: [{ value: 'ios', label: 'iOS' }, { value: 'android', label: 'Android' }] },
    { value: 'archive', label: 'Archive', disabled: true, children: [] },
  ] },
  { value: 'team', label: 'Team', children: [{ value: 'people', label: 'People' }, { value: 'holidays', label: 'Holidays' }] },
  { value: 'notes', label: 'Notes' },
];

/** A file for the file fields. */
export const file = () => new File([new Uint8Array(2_400_000)], 'Annual report.pdf', { type: 'application/pdf' });

/** Files for the file areas. */
export const files = () => [file(), new File([new Uint8Array(86_000)], 'photo.jpg', { type: 'image/jpeg' })];

for (const sample of document.querySelectorAll<TreeElement>('h5-tree[data-sample]')) {
  sample.items = FOLDERS;
  sample.expanded = ['projects', 'website'];
  if (!sample.value && !sample.multiple) sample.value = 'design';
}
for (const sample of document.querySelectorAll<FieldFileElement>('h5-field-file[data-file]')) sample.file = file();
for (const sample of document.querySelectorAll<AreaFileElement>('h5-area-file[data-files]')) sample.files = files();
// A theme editor among samples colors its own sample only, not the page around it.
for (const sample of document.querySelectorAll<ThemeEditorElement>('h5-theme-editor[data-sample]')) {
  sample.target = sample.closest<HTMLElement>('[data-component]');
}
