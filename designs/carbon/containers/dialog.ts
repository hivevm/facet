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
      box-shadow: 0 2px 6px rgb(0 0 0 / .3);
    }
    /* The overlay of Carbon: gray 100 at 50 %. */
    [part="container"]::backdrop { background: rgb(22 22 22 / .5); }
    [part="headline"] { font-weight: 400; color: ${color(headline)}; }
  `],
};
