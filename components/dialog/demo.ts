import './renderers/material';
import './renderers/compact';
import type { DialogElement } from './element';
import type { SnackbarElement } from '../snackbar/element';
import { checked, create, demo } from '../../catalog/demo';

/** In the stage: a dialog in place, see style.css. The button opens a real one. */
const fill = (dialog: DialogElement) => {
  const button = dialog.localName.replace('dialog', 'button');
  dialog.headline = 'Delete theme?';
  dialog.innerHTML = `<p>The theme is removed from this browser.</p>
    <${button} slot="actions" variant="text" value="" autofocus>Cancel</${button}>
    <${button} slot="actions" variant="text" value="delete">Delete</${button}>`;
  return dialog;
};
const live = fill(create<DialogElement>());
document.body.append(live);
live.addEventListener('closed', () =>
  document.querySelector<SnackbarElement>('#snackbar')!.show(live.returnValue ? `Closed with "${live.returnValue}"` : 'Canceled'));
document.querySelector('#show-dialog')!.addEventListener('click', () => live.show());
const sample = fill(create<DialogElement>());
sample.querySelector('[autofocus]')!.removeAttribute('autofocus');
demo(sample, () => { live.alert = checked('alert'); });
