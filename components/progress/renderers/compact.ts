import { css } from 'lit';
import design from '../spec/design.compact.json';
import { ProgressElement } from '../element';
import { progressFrame } from '../frame';
import { color } from '../../shared/compact';

const d = design.sizes.default;
const { linear, circular } = design.variants;

export class H5CompactProgress extends ProgressElement {
  constructor() { super(d); }

  static styles = [progressFrame(d), css`
    /* Without a gap, the track goes on below the round end of the active indicator. */
    [part="bar"] { background: ${color(linear.track)}; }
    div[part="active"] { background: ${color(linear.active)}; }
    circle[part="active"] { stroke: ${color(circular.active)}; }
    circle[part="track"] { stroke: ${color(circular.track)}; }
  `];
}

customElements.define('h5-compact-progress', H5CompactProgress);
