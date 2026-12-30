import design from './field-number.json';
import type { DesignEntry } from '../../../components/shared/design';
import { fieldNumberFrame } from '../../../components/values/field-number/frame';
import { iconRoles } from '../icon-roles';
import { compactFieldStyles, compactSideStyles } from '../field';

const d = design.sizes.default;

export const fieldNumber: DesignEntry = {
  icons: iconRoles('clear'),
  styles: [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), fieldNumberFrame],
};

