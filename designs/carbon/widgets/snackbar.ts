import { css } from 'lit';
import design from './snackbar.json';
import type { Entry } from '../../../components/shared/design';
import { snackbarFrame } from '../../../components/widgets/snackbar/frame';
import { color, font } from '../css';
import { icons } from '../icons';

const { container, outline, text } = design.variants.message;

export const snackbar: Entry<'snackbar'> = {
  icons: { close: icons.close },
  options: { buttons: { action: { variant: 'text' } } },
  styles: [snackbarFrame(design.sizes.default), css`
    [part="container"] {
      background: ${color(container)}; color: ${color(text)}; font-family: ${font};
      /* The toast of Carbon: a bar in the accent color at the start. */
      box-shadow: inset 3px 0 0 ${color(outline)}, 0 2px 6px rgb(0 0 0 / .2); letter-spacing: .16px;
    }
    /* Buttons of the inverse background. */
    [part="action"]::part(button) { color: ${color(text)}; border-color: ${color(text)}; }
    [part="action"]::part(button):hover { color: ${color(text)}; }
    [part="close"]::part(container) { color: ${color(text)}; }
  `],
};
