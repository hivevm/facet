import { css } from 'lit';
import design from './progress.json';
import type { DesignEntry } from '../../../components/shared/design';
import { progressFrame } from '../../../components/values/progress/frame';
import { color } from '../css';

const d = design.sizes.default;
const { linear, circular } = design.variants;

export const progress: DesignEntry = {
  // The measurements the circle is drawn with.
  options: { circle: d },
  styles: [progressFrame(d), css`
    /* Without a gap, the track goes on below the round end of the active indicator. */
    [part="bar"], [part="bar"] > * { border-radius: 0; }
    [part="bar"] { background: ${color(linear.track)}; }
    div[part="active"] { background: ${color(linear.active)}; }
    circle[part="active"] { stroke: ${color(circular.active)}; }
    circle[part="track"] { stroke: ${color(circular.track)}; }
  `],
};

