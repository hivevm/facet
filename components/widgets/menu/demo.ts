import type { MenuActionDetail, MenuElement } from './element';
import type { SnackbarElement } from '../snackbar/element';
import { create, demo } from '../../../catalog/demo';

const icon = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const CUT = icon('M9.64 7.64c.23-.5.36-1.05.36-1.64 0-2.21-1.79-4-4-4S2 3.79 2 6s1.79 4 4 4c.59 0 1.14-.13 1.64-.36L10 12l-2.36 2.36C7.14 14.13 6.59 14 6 14c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4c0-.59-.13-1.14-.36-1.64L12 14l7 7h3v-1L9.64 7.64zM6 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0 12a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm6-7.5a.5.5 0 1 1 0-1 .5.5 0 0 1 0 1zM19 3l-6 6 2 2 7-7V3z');
const COPY = icon('M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z');
const VIEW = icon('M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z');

const menu = create<MenuElement>();
menu.innerHTML = `
  <h5-button slot="trigger" variant="outlined">Edit</h5-button>
  <p>3 lines selected</p>
  <optgroup label="History"><option value="Undo" data-shortcut="u" data-end="Ctrl+Z">Undo</option></optgroup>
  <optgroup label="Clipboard"><option value="Cut" data-shortcut="x">${CUT}Cut</option><option value="Copy" data-shortcut="c">${COPY}Copy</option>
    <option value="Paste" disabled>Paste (empty)</option></optgroup>
  <hr>
  <h5-menu label="View" shortcut="v">${VIEW.replace('<svg', '<svg slot="icon"')}
    <optgroup label="Show" data-check="multiple" data-keep-open>
      <option value="Line numbers" selected>Line numbers</option><option value="Minimap">Minimap</option></optgroup>
    <optgroup label="Density" data-check="single">
      <option value="Comfortable" data-supporting="More room between lines">Comfortable</option>
      <option value="Compact" data-supporting="More lines on the screen" selected>Compact</option></optgroup>
  </h5-menu>`;
// The menu keeps no value: the page checks the items.
menu.addEventListener('action', (e) => {
  const { value } = (e as CustomEvent<MenuActionDetail>).detail;
  const option = [...menu.querySelectorAll('option')].find((o) => o.value === value)!;
  const check = option.closest('optgroup')?.dataset.check;
  if (check === 'multiple') option.toggleAttribute('selected');
  else if (check === 'single') for (const o of option.parentElement!.querySelectorAll('option')) o.toggleAttribute('selected', o === option);
  document.querySelector<SnackbarElement>('#snackbar')!.show(`Chosen: ${value}`);
});
demo(menu);
