## Purpose
A tree shows nodes in levels, for example folders or categories. Nodes with children can be expanded
and collapsed. People select one node, or with `multiple` several.

## Usage
- Use it for data that is nested by nature and where people need to see where a node is. For a flat
  choice, use a list.
- Give every tree a `label`, or an `aria-label` if a heading next to it already names it.
- Keep it shallow: from about four levels on, people lose their way. Expand the path to the selected
  node at the start.
- A tree scrolls when it is given a height.

## Items
The nodes are given as the property `items`. A node with `children`, even an empty array, can be
expanded. `expanded` holds the values of the expanded nodes and is updated when people expand or
collapse one, with the event `toggle`.

```js
const tree = document.querySelector('h5-tree');
tree.items = [
  { value: 'docs', label: 'Documents', children: [
    { value: 'cv', label: 'CV' },
    { value: 'tax', label: 'Taxes', children: [{ value: '2026', label: '2026' }] },
  ] },
  { value: 'notes', label: 'Notes', disabled: true },
];
tree.expanded = ['docs'];
tree.addEventListener('change', () => console.log(tree.value));
```

`value` is the first selected value, `values` an array of all of them, also of nodes that are hidden
in a collapsed one. In a form, each of them is an entry of its own: `formData.getAll('folder')`. The
children of a disabled node are disabled as well.

## Own content
Subclasses can show more than the label, for example an icon per node, by overriding
`content(item)`. What it returns is also the name of the node for screen readers.

```js
import { html } from 'lit';
import { H5Tree } from '@hivevm/facet/tree';
class FileTree extends H5Tree {
  content(item) { return html`${item.children ? folderIcon : fileIcon} ${item.label}`; }
}
customElements.define('my-file-tree', FileTree);
```

## Next steps
This is a first version. Planned, but not part of it yet:
- Loading children on demand, when a node is expanded for the first time (lazy loading), with a
  state that shows the loading.
- Checkboxes with a mixed state that select a whole branch.
- Moving nodes by drag and drop, and with the keyboard.
- Reading the nodes from markup, for example nested lists.
- Virtual scrolling for trees with many thousand nodes.
- Arrow right and left swapped in right-to-left languages.
