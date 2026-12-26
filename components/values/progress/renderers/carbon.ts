import { css } from 'lit';
import design from '../spec/design.carbon.json';
import { ProgressElement } from '../element';
import { progressFrame } from '../frame';
import { color } from '../../../shared/carbon/css';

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
