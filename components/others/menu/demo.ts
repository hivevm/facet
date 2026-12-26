import type { MenuActionDetail, MenuElement } from './element';
import type { SnackbarElement } from '../snackbar/element';
import { create, demo } from '../../../catalog/demo';

const menu = create<MenuElement>();
menu.innerHTML = `
  <h5-button slot="trigger" variant="outlined">Edit</h5-button>
  <optgroup label="History"><option value="Undo">Undo</option></optgroup>
  <optgroup label="Clipboard"><option value="Cut">Cut</option><option value="Copy">Copy</option>
    <option value="Paste" disabled>Paste (empty)</option></optgroup>`;
menu.addEventListener('action', (e) =>
  document.querySelector<SnackbarElement>('#snackbar')!.show(`Chosen: ${(e as CustomEvent<MenuActionDetail>).detail.value}`));
demo(menu);
