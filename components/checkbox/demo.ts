import { H5Checkbox } from './renderers/material';
import design from './spec/design.json';
import { toggleDemo } from '../../catalog/toggle-demo';

const control = (id: string) => document.querySelector<H5Checkbox>(`#${id}`)!;
const d = design.sizes.default;
const target = design.minTouchTarget;
const el = new H5Checkbox();
el.checked = true;

toggleDemo(el, () => [
  { name: 'Container', part: 'container', width: d.height, height: d.height, radius: d.radius, shape: true },
  { name: 'State layer', part: 'state', width: d.stateLayer, height: d.stateLayer, radius: d.stateLayer / 2 },
  { name: 'Touch target', part: 'target', width: target, height: target, radius: 0 },
], (changed) => {
  el.required = control('required').checked;
  if (changed === control('indeterminate')) el.indeterminate = control('indeterminate').checked;
  else control('indeterminate').checked = el.indeterminate;
});
