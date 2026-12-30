import { css } from 'lit';
import design from './field-color.json';
import type { DesignEntry } from '../../../components/shared/design';
import { px } from '../../../components/shared/css';
import { color } from '../css';
import { icons } from '../icons';
import { fieldStyles, sideStyles } from '../field';
import { colorPickerStyles } from '../color-picker';
import { pickerButtons } from '../picker-dialog';

const d = design.sizes.default;

export const fieldColor: DesignEntry = {
  // Filled unless the page says else (DSGN-designs-share-one-interface §3).
  defaults: { variant: 'filled' },
  icons: { clear: icons.cancel },
  options: { buttons: pickerButtons },
  styles: [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), css`
    [part="field"] { anchor-name: --field; }
    /* The color button: the swatch instead of an icon, with the focus ring around it. */
    [part="button"] { padding: ${px((d.iconTarget - d.swatch) / 2)}; }
    [part="button"]:focus-visible { outline: none; }
    [part="button"]:focus-visible [part="swatch"] { outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }
    [part="swatch"] {
      display: block; box-sizing: border-box; width: ${px(d.swatch)}; height: ${px(d.swatch)}; border-radius: 50%;
      border: 1px solid ${color(design.colors.swatch)}; forced-color-adjust: none;
    }
    /* No color: empty, struck through. */
    [part="swatch"].empty { background: linear-gradient(to top right, transparent calc(50% - 1px), ${color(design.colors.swatch)} 50%, transparent calc(50% + 1px)); }
    [part="support"].empty { display: none; }
  `, colorPickerStyles(d.height)],
};

