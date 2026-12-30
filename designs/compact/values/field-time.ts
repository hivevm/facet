import design from './field-time.json';
import type { Entry } from '../../../components/shared/design';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { compactFieldStyles, compactSideStyles } from '../field';
import { compactPickerFieldStyles } from '../picker-field';
import { compactTimePickerIcons, compactTimePickerStyles } from '../time-picker';
import { compactPickerButtons } from '../panel';

const d = design.sizes.default;

export const fieldTime: Entry<'field-time'> = {
  icons: { open: icons.clock, ...iconRoles('clear'), ...compactTimePickerIcons },
  options: { buttons: compactPickerButtons },
  styles: [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), compactPickerFieldStyles(design.colors), ...compactTimePickerStyles],
};

