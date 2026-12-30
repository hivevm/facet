import { css } from 'lit';
import design from './tag.json';
import type { DesignEntry } from '../../../components/shared/design';
import { tagFrame } from '../../../components/others/tag/frame';
import { color } from '../css';

export const tag: DesignEntry = {
  styles: [...tagFrame(design.sizes.default, design.variants, color), css`
    [part~="tag"] { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); font-weight: 500; letter-spacing: 0.5px; }
  `],
};
