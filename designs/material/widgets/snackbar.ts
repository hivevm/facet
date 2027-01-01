import { css } from 'lit';
import design from './snackbar.json';
import type { Entry } from '../../../components/shared/design';
import { snackbarFrame } from '../../../components/widgets/snackbar/frame';
import { color } from '../css';
import { icons } from '../icons';

const { container, text, action, icon } = design.variants.action;

export const snackbar: Entry<'snackbar'> = {
  icons: { close: icons.close },
  options: { buttons: { action: { variant: 'text', size: 's' } } },
  styles: [snackbarFrame(design.sizes.default), css`
    [part="container"] {
      background: ${color(container)}; color: ${color(text)};
      box-shadow: 0 1px 3px rgb(0 0 0 / .3), 0 4px 8px 3px rgb(0 0 0 / .15);
      font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif);
      /* The buttons use these roles. On the inverse surface they need the inverse colors. */
      --md-sys-color-primary: ${color(action)}; --md-sys-color-secondary: ${color(action)}; --md-sys-color-on-surface-variant: ${color(icon)};
    }
  `],
};
