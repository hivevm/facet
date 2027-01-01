import design from './field-time.json';
import type { Entry } from '../../../components/shared/design';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { carbonFieldStyles, carbonSideStyles } from '../field';
import { carbonPickerFieldStyles } from '../picker-field';
import { carbonTimePickerIcons, carbonTimePickerStyles } from '../time-picker';
import { carbonPickerButtons } from '../panel';

const d = design.sizes.default;

export const fieldTime: Entry<'field-time'> = {
  icons: { open: icons.clock, ...iconRoles('clear'), ...carbonTimePickerIcons },
  options: { buttons: carbonPickerButtons },
  styles: [carbonFieldStyles(d, { ...design.colors, ...design.variants.outlined }), carbonSideStyles(d, design.colors), carbonPickerFieldStyles(design.colors), ...carbonTimePickerStyles],
};

