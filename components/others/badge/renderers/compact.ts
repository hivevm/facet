import { css } from 'lit';
import design from '../spec/design.compact.json';
import type { DesignEntry } from '../../../shared/design';
import { badgeFrame } from '../frame';
import { color, font } from '../../../shared/compact/css';

const { small, large } = design.variants;

/** The badge in Compact: the frame in its sizes, and its colors. */
export const badge: DesignEntry = {
  styles: [badgeFrame(design.sizes.default), css`
    [part~="small"] { background: ${color(small.container)}; }
    [part~="large"] { background: ${color(large.container)}; color: ${color(large.text)}; font-family: ${font}; }
  `],
};
