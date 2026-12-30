import design from './field-number.json';
import type { DesignEntry } from '../../../components/shared/design';
import { fieldNumberFrame } from '../../../components/values/field-number/frame';
import { icons } from '../icons';
import { carbonFieldStyles, carbonSideStyles } from '../field';

const d = design.sizes.default;

export const fieldNumber: DesignEntry = {
  icons: { clear: icons.close },
  styles: [carbonFieldStyles(d, { ...design.colors, ...design.variants.outlined }), carbonSideStyles(d, design.colors), fieldNumberFrame],
};

