import { css } from 'lit';
import design from '../spec/design.json';
import type { DesignEntry } from '../../../shared/design';
import { badgeFrame } from '../frame';
import { color } from '../../../shared/material/css';

const { small, large } = design.variants;

/** The badge in Material 3: the frame in its sizes, and its colors. */
export const badge: DesignEntry = {
  styles: [badgeFrame(design.sizes.default), css`
    [part~="small"] { background: ${color(small.container)}; }
    [part~="large"] { background: ${color(large.container)}; color: ${color(large.text)}; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
  `],
};
