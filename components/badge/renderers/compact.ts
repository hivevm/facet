import { css } from 'lit';
import design from '../spec/design.compact.json';
import { BadgeElement } from '../element';
import { badgeFrame } from '../frame';
import { color, font } from '../../shared/compact';

const { small, large } = design.variants;

export class H5CompactBadge extends BadgeElement {
  static styles = [badgeFrame(design.sizes.default), css`
    [part~="small"] { background: ${color(small.container)}; }
    [part~="large"] { background: ${color(large.container)}; color: ${color(large.text)}; font-family: ${font}; }
  `];
}

customElements.define('h5-compact-badge', H5CompactBadge);
