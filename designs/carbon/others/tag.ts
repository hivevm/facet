import { css } from 'lit';
import design from './tag.json';
import { TagElement } from '../../../components/others/tag/element';
import { tagFrame } from '../../../components/others/tag/frame';
import { color, font } from '../css';

export class H5Tag extends TagElement {
  static styles = [...tagFrame(design.sizes.default, design.variants, color), css`
    [part~="tag"] { font-family: ${font}; letter-spacing: 0.32px; }
  `];
}

customElements.define('h5-tag', H5Tag);
