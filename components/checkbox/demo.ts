import './renderers/material';
import './renderers/compact';
import type { CheckboxElement } from './element';
import { checked, create, demo } from '../../catalog/demo';

const checkbox = create<CheckboxElement>();
checkbox.ariaLabel = 'Demo';
checkbox.checked = true;
const indeterminate = document.querySelector<CheckboxElement>('#indeterminate')!;
demo(checkbox, (changed) => {
  checkbox.required = checked('required');
  if (changed === indeterminate) checkbox.indeterminate = indeterminate.checked;
  else indeterminate.checked = checkbox.indeterminate;
});
