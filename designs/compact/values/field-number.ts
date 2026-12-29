import { css } from 'lit';
import design from './field-number.json';
import type { DesignEntry } from '../../../components/shared/design';
import { icons } from '../icons';
import { compactFieldStyles, compactSideStyles } from '../field';

const d = design.sizes.default;

export const fieldNumber: DesignEntry = {
  icons: { clear: icons.close },
  styles: [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), css`
    .control { font-variant-numeric: tabular-nums; }
  `],
};

