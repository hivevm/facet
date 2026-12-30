import { css } from 'lit';
import design from './tag.json';
import type { DesignEntry } from '../../../components/shared/design';
import { tagFrame } from '../../../components/others/tag/frame';
import { color, font } from '../css';

export const tag: DesignEntry = {
  styles: [...tagFrame(design.sizes.default, design.variants, color), css`
    [part~="tag"] { font-family: ${font}; letter-spacing: 0.32px; }
  `],
};
