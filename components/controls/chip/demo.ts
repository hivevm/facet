import type { ChipElement } from './element';
import type { SnackbarElement } from '../../widgets/snackbar/element';
import { checked, create, demo, icon as find } from '../../../catalog/demo';

const chip = create<ChipElement>();
const icon = find('#anatomy [slot="icon"]', 'icon');
const notify = (message: string) => document.querySelector<SnackbarElement>('#snackbar')!.show(message);
chip.append('Vegetarian');
chip.addEventListener('remove', () => notify('Asked to be removed'));
chip.addEventListener('click', () => { if (!chip.selectable) notify('Pressed'); });
demo(chip, () => {
  chip.selectable = checked('selectable');
  chip.removable = checked('removable');
  if (checked('icon')) chip.append(icon); else icon.remove();
});
