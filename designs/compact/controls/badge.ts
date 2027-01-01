import { css } from 'lit';
import design from './badge.json';
import type { Entry } from '../../../components/shared/design';
import { badgeFrame } from '../../../components/controls/badge/frame';
import { color, font } from '../css';

const { small, large } = design.variants;

/** The badge in Compact: the frame in its sizes, and its colors. */
export const badge: Entry<'badge'> = {
  styles: [badgeFrame(design.sizes.default), css`
    [part~="small"] { background: ${color(small.container)}; }
    [part~="large"] { background: ${color(large.container)}; color: ${color(large.text)}; font-family: ${font}; }
  `],
};
