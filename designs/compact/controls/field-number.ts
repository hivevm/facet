import design from './field-number.json';
import type { Entry } from '../../../components/shared/design';
import { fieldNumberFrame } from '../../../components/controls/field-number/frame';
import { iconRoles } from '../icon-roles';
import { compactFieldStyles, compactSideStyles } from '../field';

const d = design.sizes.default;

export const fieldNumber: Entry<'field-number'> = {
  icons: iconRoles('clear'),
  styles: [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), fieldNumberFrame],
};

