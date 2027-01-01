import type { TreeElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';
import { FOLDERS } from '../../../catalog/samples';

const tree = create<TreeElement>();
Object.assign(tree, { label: 'Folder', supporting: 'Where the file is saved', items: FOLDERS, expanded: ['projects'] });
demo(tree, () => {
  tree.multiple = checked('multiple');
  tree.required = checked('required');
  tree.error = checked('error') ? 'You cannot save files here' : '';
});
