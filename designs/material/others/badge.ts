import { css } from 'lit';
import design from './badge.json';
import type { DesignEntry } from '../../../components/shared/design';
import { badgeFrame } from '../../../components/others/badge/frame';
import { color } from '../css';

const { small, large } = design.variants;

/** The badge in Material 3: the frame in its sizes, and its colors. */
export const badge: DesignEntry = {
  styles: [badgeFrame(design.sizes.default), css`
    [part~="small"] { background: ${color(small.container)}; }
    [part~="large"] { background: ${color(large.container)}; color: ${color(large.text)}; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
  `],
};
