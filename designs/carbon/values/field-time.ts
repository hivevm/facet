import design from './field-time.json';
import type { DesignEntry } from '../../../components/shared/design';
import { icons } from '../icons';
import { carbonFieldStyles, carbonSideStyles } from '../field';
import { carbonPickerFieldStyles } from '../picker-field';
import { carbonTimePickerIcons, carbonTimePickerStyles } from '../time-picker';
import { carbonPickerButtons } from '../panel';

const d = design.sizes.default;

export const fieldTime: DesignEntry = {
  icons: { open: icons.clock, clear: icons.close, ...carbonTimePickerIcons },
  options: { buttons: carbonPickerButtons },
  styles: [carbonFieldStyles(d, { ...design.colors, ...design.variants.outlined }), carbonSideStyles(d, design.colors), carbonPickerFieldStyles(design.colors), ...carbonTimePickerStyles],
};

