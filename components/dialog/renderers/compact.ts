import { css } from 'lit';
import design from '../spec/design.compact.json';
import { DialogElement } from '../element';
import { dialogFrame } from '../frame';
import { color, font } from '../../shared/compact';

const { container, outline, headline, text } = design.variants.dialog;

export class H5CompactDialog extends DialogElement {
  static styles = [dialogFrame(design.sizes.default), css`
    [part="container"] {
      background: ${color(container)}; color: ${color(text)}; font-family: ${font};
      box-shadow: inset 0 0 0 1px ${color(outline)}, 0 8px 32px rgb(0 0 0 / .24);
    }
    [part="headline"] { font-weight: 600; color: ${color(headline)}; }
  `];
}

customElements.define('h5-compact-dialog', H5CompactDialog);
