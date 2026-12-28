import type { BreadcrumbsActionDetail, BreadcrumbsElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

const PATH = ['/', 'home', 'dev', 'brood', 'src', 'components', 'navigation'];
const crumbs = create<BreadcrumbsElement>();
crumbs.label = 'Folder';
/** Shows the path up to a folder, as a file browser does when a part is chosen. */
const show = (length: number) => { crumbs.innerHTML = PATH.slice(0, length).map((p) => `<option value="${p}">${p}</option>`).join(''); };
crumbs.addEventListener('action', (e) => show((e as CustomEvent<BreadcrumbsActionDetail>).detail.index + 1));
show(PATH.length);
demo(crumbs, () => {
  crumbs.style.width = checked('narrow') ? '280px' : '';
  if (crumbs.children.length < 3) show(PATH.length);
});
