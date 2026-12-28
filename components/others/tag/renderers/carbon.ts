import { css } from 'lit';
import design from '../spec/design.carbon.json';
import { TagElement } from '../element';
import { tagFrame } from '../frame';
import { color, font } from '../../../shared/carbon/css';

export class H5Tag extends TagElement {
  static styles = [...tagFrame(design.sizes.default, design.variants, color), css`
    [part~="tag"] { font-family: ${font}; letter-spacing: 0.32px; }
  `];
}

customElements.define('h5-tag', H5Tag);
