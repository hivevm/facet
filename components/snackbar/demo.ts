import './renderers/material';
import './renderers/compact';
import type { SnackbarElement } from './element';
import { checked, create, demo } from '../../catalog/demo';

/** In the stage: a snackbar in place, see style.css. The button shows a real one: the one of the page, or one of the same design. */
const sample = create<SnackbarElement>();
const live = document.querySelector<SnackbarElement>(`body > ${sample.localName}`) ?? create<SnackbarElement>();
document.body.append(live);
sample.message = 'Theme deleted';
const stage = document.querySelector<HTMLElement>('#stage')!;
demo(sample, () => {
  sample.action = checked('action') ? 'Undo' : '';
  stage.dataset.variant = checked('action') ? 'action' : 'message';
});
document.querySelector('#show-snackbar')!.addEventListener('click', () => live.show(sample.message, { action: sample.action }));
