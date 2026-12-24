import { H5IconButton } from './renderers/material';
import design from './spec/design.json';
import { toggleDemo } from '../../catalog/toggle-demo';

const d = design.sizes.default;
const target = design.minTouchTarget;
const el = new H5IconButton();
el.append(document.querySelector('#types svg')!.cloneNode(true));

toggleDemo(el, () => [
  { name: 'Icon', part: 'icon', width: d.icon, height: d.icon, radius: 0 },
  { name: 'Container', part: 'container', width: d.height, height: d.height, radius: d.height / 2, shape: true },
  { name: 'Touch target', part: 'target', width: target, height: target, radius: 0 },
], () => {
  el.variant = document.querySelector<HTMLInputElement>('#variant')!.value as typeof el.variant;
});
