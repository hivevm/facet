import { css } from 'lit';
import design from './field-number.json';
import type { Entry } from '../../../components/shared/design';
import { fieldNumberFrame } from '../../../components/controls/field-number/frame';
import { iconRoles } from '../icon-roles';
import { fieldStyles, sideStyles } from '../field';

const d = design.sizes.default;

export const fieldNumber: Entry<'field-number'> = {
  // Filled unless the page says else (DSGN-designs-share-one-interface §3).
  defaults: { variant: 'filled' },
  icons: iconRoles('clear'),
  styles: [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), fieldNumberFrame, css`
    [part="support"].empty { display: none; }
  `],
};

