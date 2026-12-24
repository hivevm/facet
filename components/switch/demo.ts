import { H5Switch } from './renderers/material';
import design from './spec/design.json';
import { toggleDemo } from '../../catalog/toggle-demo';

const d = design.sizes.default;
const el = new H5Switch();
el.checked = true;

toggleDemo(el, () => {
  const x = (d.width - d.height) / 2 * (el.checked ? 1 : -1);
  const handle = el.checked ? d.handleSelected : d.handle;
  return [
    { name: 'Track', part: 'track', width: d.width, height: d.height, radius: d.height / 2, shape: true },
    { name: el.checked ? 'Handle, on' : 'Handle, off', part: 'handle', width: handle, height: handle, radius: handle / 2, x },
    { name: 'State layer', part: 'state', width: d.stateLayer, height: d.stateLayer, radius: d.stateLayer / 2, x },
  ];
});
