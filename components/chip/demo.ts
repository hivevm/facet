import './renderers/material';
import './renderers/compact';
import type { ChipElement } from './element';
import type { SnackbarElement } from '../snackbar/element';
import { checked, create, demo } from '../../catalog/demo';

const chip = create<ChipElement>();
const icon = document.querySelector('#anatomy [slot="icon"]')!.cloneNode(true) as Element;
const notify = (message: string) => document.querySelector<SnackbarElement>('#snackbar')!.show(message);
chip.append('Vegetarian');
chip.addEventListener('remove', () => notify('Asked to be removed'));
chip.addEventListener('click', () => { if (!chip.selectable) notify('Pressed'); });
demo(chip, () => {
  chip.selectable = checked('selectable');
  chip.removable = checked('removable');
  if (checked('icon')) chip.append(icon); else icon.remove();
});
