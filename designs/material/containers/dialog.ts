import { css } from 'lit';
import design from './dialog.json';
import type { DesignEntry } from '../../../components/shared/design';
import { dialogFrame } from '../../../components/containers/dialog/frame';
import { color } from '../css';

const { container, headline, text } = design.variants.dialog;

export const dialog: DesignEntry = {
  styles: [dialogFrame(design.sizes.default), css`
    [part="container"] {
      background: ${color(container)}; color: ${color(text)}; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif);
      box-shadow: 0 1px 3px rgb(0 0 0 / .3), 0 4px 8px 3px rgb(0 0 0 / .15);
    }
    [part="headline"] { font-weight: 400; color: ${color(headline)}; }
  `],
};
