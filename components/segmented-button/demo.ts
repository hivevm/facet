import { H5SegmentedButton } from './renderers/material';
import { demo } from '../../catalog/demo';

const buttons = new H5SegmentedButton();
Object.assign(buttons, { label: 'View', value: 'day' });
buttons.append(...['Day', 'Week', 'Month'].map((label) => new Option(label, label.toLowerCase())));
demo(buttons);
