import './renderers/material';
import './renderers/compact';
import '../button/renderers/material';
import '../button/renderers/compact';
import type { MenuActionDetail, MenuElement } from './element';
import type { SnackbarElement } from '../snackbar/element';
import { create, demo } from '../../catalog/demo';

const menu = create<MenuElement>();
const button = menu.localName.replace('menu', 'button');
menu.innerHTML = `
  <${button} slot="trigger" variant="outlined">Edit</${button}>
  <optgroup label="History"><option value="Undo">Undo</option></optgroup>
  <optgroup label="Clipboard"><option value="Cut">Cut</option><option value="Copy">Copy</option>
    <option value="Paste" disabled>Paste (empty)</option></optgroup>`;
menu.addEventListener('action', (e) =>
  document.querySelector<SnackbarElement>('#snackbar')!.show(`Chosen: ${(e as CustomEvent<MenuActionDetail>).detail.value}`));
demo(menu);
