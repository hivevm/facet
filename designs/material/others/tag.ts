import { css } from 'lit';
import design from './tag.json';
import { TagElement } from '../../../components/others/tag/element';
import { tagFrame } from '../../../components/others/tag/frame';
import { color } from '../css';

export class H5Tag extends TagElement {
  static styles = [...tagFrame(design.sizes.default, design.variants, color), css`
    [part~="tag"] { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); font-weight: 500; letter-spacing: 0.5px; }
  `];
}

customElements.define('h5-tag', H5Tag);
