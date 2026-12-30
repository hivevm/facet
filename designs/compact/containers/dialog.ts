import { css } from 'lit';
import design from './dialog.json';
import type { DesignEntry } from '../../../components/shared/design';
import { dialogFrame } from '../../../components/containers/dialog/frame';
import { color, font } from '../css';

const { container, outline, headline, text } = design.variants.dialog;

export const dialog: DesignEntry = {
  styles: [dialogFrame(design.sizes.default), css`
    [part="container"] {
      background: ${color(container)}; color: ${color(text)}; font-family: ${font};
      box-shadow: inset 0 0 0 1px ${color(outline)}, 0 8px 32px rgb(0 0 0 / .24);
    }
    [part="headline"] { font-weight: 600; color: ${color(headline)}; }
  `],
};
