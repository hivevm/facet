import { css } from 'lit';
import design from './field-color.json';
import type { Entry } from '../../../components/shared/design';
import { fieldColorFrame } from '../../../components/controls/field-color/frame';
import { color } from '../css';
import { iconRoles } from '../icon-roles';
import { fieldStyles, sideStyles } from '../field';
import { colorPickerStyles } from '../color-picker';
import { pickerButtons } from '../picker-dialog';

const d = design.sizes.default;

export const fieldColor: Entry<'field-color'> = {
  // Filled unless the page says else (DSGN-designs-share-one-interface §3).
  defaults: { variant: 'filled' },
  icons: iconRoles('clear'),
  options: { buttons: pickerButtons },
  styles: [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), fieldColorFrame(d), css`
    /* The focus ring around the swatch. */
    [part="button"]:focus-visible [part="swatch"] { outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }
    [part="swatch"] {
      border-radius: 50%; border: 1px solid ${color(design.colors.swatch)}; forced-color-adjust: none;
    }
    /* No color: empty, struck through. */
    [part="swatch"].empty { background: linear-gradient(to top right, transparent calc(50% - 1px), ${color(design.colors.swatch)} 50%, transparent calc(50% + 1px)); }
    [part="support"].empty { display: none; }
  `, colorPickerStyles(d.height)],
};

