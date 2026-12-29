import { css } from 'lit';
import design from './progress.json';
import { ProgressElement } from '../../../components/values/progress/element';
import { progressFrame } from '../../../components/values/progress/frame';
import { px } from '../../../components/shared/css';
import { color } from '../css';

const d = design.sizes.default;
const { linear, circular } = design.variants;

export class H5Progress extends ProgressElement {
  constructor() { super(d); }

  static styles = [progressFrame(d), css`
    div[part="active"] { background: ${color(linear.active)}; }
    div[part="track"] { background: ${color(linear.track)}; }
    /* The dot marks the end of the track, for people who hardly see the track itself. */
    [part="bar"]:not(.indeterminate)::after {
      content: ""; position: absolute; right: 0; top: 50%; width: ${px(d.stop)}; height: ${px(d.stop)}; transform: translateY(-50%); border-radius: 50%; background: ${color(linear.active)};
    }
    circle[part="active"] { stroke: ${color(circular.active)}; }
    circle[part="track"] { stroke: ${color(circular.track)}; }
  `];
}

customElements.define('h5-progress', H5Progress);
