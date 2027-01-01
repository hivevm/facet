import type { EntryActionDetail, EntryListElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

const WORKSPACES = [
  { value: 'brood', state: ['success', 'Running', true], path: '~/dev/brood', figures: 'CPU 3 % · 412 MB' },
  { value: 'facet', state: ['neutral', 'Stopped', false], path: '~/dev/facet', figures: '' },
  { value: 'notes', state: ['warning', 'Starting', true], path: '~/notes', figures: 'CPU 41 % · 96 MB' },
] as const;
/** The headings of a document, with their levels. */
const HEADINGS = [['Usage', 1], ['Install', 2], ['Themes', 2], ['Presets', 3], ['Changelog', 1]] as const;
/** The icon of a workspace, before its title. */
const FOLDER = '<svg slot="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8z"/></svg>';
const STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>';

const list = create<EntryListElement>();
list.label = 'Workspaces';
let current = 'brood';
/** The groups that are unfolded, as a page remembers them. */
const open = new Set(['Workspaces']);
/** Draws the list again from its data, as a page does: the focus stays on the entry it was on. */
const draw = () => {
  const links = checked('links'), groups = checked('groups');
  list.roving = checked('roving');
  const href = (value: string) => (links ? ` href="#${value}"` : '');
  const entry = (value: string, content: string) => `<h5-entry value="${value}"${href(value)}${value === current ? ' current' : ''}>${content}</h5-entry>`;
  const workspaces = WORKSPACES.map((w) => entry(w.value, `${FOLDER}${w.value}<h5-tag slot="tag" tone="${w.state[0]}"${w.state[2] ? ' active' : ''}>${w.state[1]}</h5-tag>
    <span slot="supporting">${w.path}</span>${w.figures ? `<span slot="figures">${w.figures}</span>` : ''}
    <h5-icon-button slot="actions" aria-label="Stop ${w.value}">${STOP}</h5-icon-button>`)).join('');
  const headings = HEADINGS.map(([title, level]) => entry(title.toLowerCase(), title).replace('<h5-entry ', `<h5-entry level="${level}" `)).join('');
  const running = WORKSPACES.filter((w) => w.state[2]).length;
  const group = (label: string, count: string, content: string) =>
    `<h5-entry-group label="${label}" foldable${open.has(label) ? ' open' : ''}><span slot="count">${count}</span>${content}</h5-entry-group>`;
  list.innerHTML = groups ? group('Workspaces', `${running}/${WORKSPACES.length} running`, workspaces) + group('README', String(HEADINGS.length), headings) : workspaces;
};
list.addEventListener('action', (e) => {
  e.preventDefault();
  current = (e as CustomEvent<EntryActionDetail>).detail.value;
  draw();
});
list.addEventListener('toggle', (e) => {
  const group = e.target as HTMLElement & { label: string; open: boolean };
  if (group.open) open.add(group.label);
  else open.delete(group.label);
});
list.style.maxWidth = '360px';
demo(list, draw);
