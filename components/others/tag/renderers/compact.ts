import { css } from 'lit';
import design from '../spec/design.compact.json';
import { TagElement } from '../element';
import { tagFrame } from '../frame';
import { color, font } from '../../../shared/compact/css';

export class H5Tag extends TagElement {
  static styles = [...tagFrame(design.sizes.default, design.variants, color), css`
    [part~="tag"] { font-family: ${font}; font-weight: 500; }
  `];
}

customElements.define('h5-tag', H5Tag);
