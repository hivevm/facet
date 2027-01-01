import design from './field-number.json';
import type { Entry } from '../../../components/shared/design';
import { fieldNumberFrame } from '../../../components/controls/field-number/frame';
import { iconRoles } from '../icon-roles';
import { carbonFieldStyles, carbonSideStyles } from '../field';

const d = design.sizes.default;

export const fieldNumber: Entry<'field-number'> = {
  icons: iconRoles('clear'),
  styles: [carbonFieldStyles(d, { ...design.colors, ...design.variants.outlined }), carbonSideStyles(d, design.colors), fieldNumberFrame],
};

