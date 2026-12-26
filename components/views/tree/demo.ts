import type { TreeElement, TreeItem } from './element';
import { checked, create, demo } from '../../../catalog/demo';

/** Nodes for the samples of the catalog, which can only be set as a property. */
const FOLDERS: TreeItem[] = [
  { value: 'projects', label: 'Projects', children: [
    { value: 'website', label: 'Website', children: [{ value: 'design', label: 'Design' }, { value: 'content', label: 'Content' }] },
    { value: 'app', label: 'Mobile app', children: [{ value: 'ios', label: 'iOS' }, { value: 'android', label: 'Android' }] },
    { value: 'archive', label: 'Archive', disabled: true, children: [] },
  ] },
  { value: 'team', label: 'Team', children: [{ value: 'people', label: 'People' }, { value: 'holidays', label: 'Holidays' }] },
  { value: 'notes', label: 'Notes' },
];
for (const sample of document.querySelectorAll<TreeElement>('h5-tree[data-sample]')) {
  sample.items = FOLDERS;
  sample.expanded = ['projects', 'website'];
  if (!sample.value && !sample.multiple) sample.value = 'design';
}

const tree = create<TreeElement>();
Object.assign(tree, { label: 'Folder', supporting: 'Where the file is saved', items: FOLDERS, expanded: ['projects'] });
demo(tree, () => {
  tree.multiple = checked('multiple');
  tree.required = checked('required');
  tree.error = checked('error') ? 'You cannot save files here' : '';
});
