import type { EntryActionDetail, EntryListElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

const WORKSPACES = [
  { value: 'brood', state: ['success', 'Running', true], path: '~/dev/brood', figures: 'CPU 3 % · 412 MB' },
  { value: 'facet', state: ['neutral', 'Stopped', false], path: '~/dev/facet', figures: '' },
  { value: 'notes', state: ['warning', 'Starting', true], path: '~/notes', figures: 'CPU 41 % · 96 MB' },
] as const;
const DOCUMENTS = ['README', 'Architecture', 'Changelog'];
const STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>';

const list = create<EntryListElement>();
list.label = 'Workspaces';
let current = 'brood';
/** Draws the list again from its data, as a page does: the focus stays on the entry it was on. */
const draw = () => {
  const links = checked('links'), groups = checked('groups');
  const href = (value: string) => (links ? ` href="#${value}"` : '');
  const entry = (value: string, content: string) => `<h5-entry value="${value}"${href(value)}${value === current ? ' current' : ''}>${content}</h5-entry>`;
  const workspaces = WORKSPACES.map((w) => entry(w.value, `${w.value}<h5-tag slot="tag" tone="${w.state[0]}"${w.state[2] ? ' active' : ''}>${w.state[1]}</h5-tag>
    <span slot="supporting">${w.path}</span>${w.figures ? `<span slot="figures">${w.figures}</span>` : ''}
    <h5-icon-button slot="actions" aria-label="Stop ${w.value}">${STOP}</h5-icon-button>`)).join('');
  const documents = DOCUMENTS.map((d) => entry(d.toLowerCase(), d)).join('');
  list.innerHTML = groups ? `<h5-entry-group label="Workspaces">${workspaces}</h5-entry-group><h5-entry-group label="Documents">${documents}</h5-entry-group>` : workspaces;
};
list.addEventListener('action', (e) => {
  e.preventDefault();
  current = (e as CustomEvent<EntryActionDetail>).detail.value;
  draw();
});
list.style.maxWidth = '360px';
demo(list, draw);
