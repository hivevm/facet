import { H5Checkbox } from './renderers/material';
import { checked, demo } from '../../catalog/demo';

const checkbox = new H5Checkbox();
checkbox.ariaLabel = 'Demo';
checkbox.checked = true;
const indeterminate = document.querySelector<H5Checkbox>('#indeterminate')!;
demo(checkbox, (changed) => {
  checkbox.required = checked('required');
  if (changed === indeterminate) checkbox.indeterminate = indeterminate.checked;
  else indeterminate.checked = checkbox.indeterminate;
});
