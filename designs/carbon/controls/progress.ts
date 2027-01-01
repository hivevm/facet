import { css } from 'lit';
import design from './progress.json';
import type { Entry } from '../../../components/shared/design';
import { progressFrame } from '../../../components/controls/progress/frame';
import { color } from '../css';

const d = design.sizes.default;
const { linear, circular } = design.variants;

export const progress: Entry<'progress'> = {
  styles: [progressFrame(d), css`
    /* Without a gap, the track goes on below the round end of the active indicator. */
    [part="bar"], [part="bar"] > * { border-radius: 0; }
    [part="bar"] { background: ${color(linear.track)}; }
    div[part="active"] { background: ${color(linear.active)}; }
    circle[part="active"] { stroke: ${color(circular.active)}; }
    circle[part="track"] { stroke: ${color(circular.track)}; }
  `],
};

