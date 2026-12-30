import { css } from 'lit';
import design from './field-number.json';
import type { DesignEntry } from '../../../components/shared/design';
import { icons } from '../icons';
import { fieldStyles, sideStyles } from '../field';

const d = design.sizes.default;

export const fieldNumber: DesignEntry = {
  // Filled unless the page says else (DSGN-designs-share-one-interface §3).
  defaults: { variant: 'filled' },
  icons: { clear: icons.cancel },
  styles: [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), css`
    .control { font-variant-numeric: tabular-nums; }
    [part="support"].empty { display: none; }
  `],
};

