import { H5Snackbar } from './renderers/material';
import { checked, demo } from '../../catalog/demo';

/** In the stage: a snackbar in place, see style.css. The button shows the real one of the page. */
const sample = new H5Snackbar();
sample.message = 'Theme deleted';
const stage = document.querySelector<HTMLElement>('#stage')!;
demo(sample, () => {
  sample.action = checked('action') ? 'Undo' : '';
  stage.dataset.variant = checked('action') ? 'action' : 'message';
});
document.querySelector('#show-snackbar')!.addEventListener('click', () =>
  document.querySelector<H5Snackbar>('#snackbar')!.show(sample.message, { action: sample.action }));
