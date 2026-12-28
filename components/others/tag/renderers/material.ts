import { css } from 'lit';
import design from '../spec/design.json';
import { TagElement } from '../element';
import { tagFrame } from '../frame';
import { color } from '../../../shared/material/css';

export class H5Tag extends TagElement {
  static styles = [...tagFrame(design.sizes.default, design.variants, color), css`
    [part~="tag"] { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); font-weight: 500; letter-spacing: 0.5px; }
  `];
}

customElements.define('h5-tag', H5Tag);
