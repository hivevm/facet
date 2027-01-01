import { css } from 'lit';
import design from './snackbar.json';
import type { Entry } from '../../../components/shared/design';
import { snackbarFrame } from '../../../components/widgets/snackbar/frame';
import { color, font } from '../css';
import { icons } from '../icons';

const { container, outline, text } = design.variants.message;

export const snackbar: Entry<'snackbar'> = {
  icons: { close: icons.close },
  styles: [snackbarFrame(design.sizes.default), css`
    [part="container"] {
      background: ${color(container)}; color: ${color(text)}; font-family: ${font};
      box-shadow: inset 0 0 0 1px ${color(outline)}, 0 4px 16px rgb(0 0 0 / .16);
    }
  `],
};
