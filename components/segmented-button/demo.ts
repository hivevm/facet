import './renderers/material';
import './renderers/compact';
import { create, demo } from '../../catalog/demo';

const buttons = create();
Object.assign(buttons, { label: 'View', value: 'day' });
buttons.append(...['Day', 'Week', 'Month'].map((label) => new Option(label, label.toLowerCase())));
demo(buttons);
