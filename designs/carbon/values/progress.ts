import { css } from 'lit';
import design from './progress.json';
import { ProgressElement } from '../../../components/values/progress/element';
import { progressFrame } from '../../../components/values/progress/frame';
import { color } from '../css';

const d = design.sizes.default;
const { linear, circular } = design.variants;

export class H5Progress extends ProgressElement {
  constructor() { super(d); }

  static styles = [progressFrame(d), css`
    /* Without a gap, the track goes on below the round end of the active indicator. */
    [part="bar"], [part="bar"] > * { border-radius: 0; }
    [part="bar"] { background: ${color(linear.track)}; }
    div[part="active"] { background: ${color(linear.active)}; }
    circle[part="active"] { stroke: ${color(circular.active)}; }
    circle[part="track"] { stroke: ${color(circular.track)}; }
  `];
}

customElements.define('h5-progress', H5Progress);
