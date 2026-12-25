import './renderers/material';
import './renderers/compact';
import type { SliderElement } from './element';
import { checked, create, demo } from '../../catalog/demo';

const slider = create<SliderElement>();
Object.assign(slider, { label: 'Volume', value: 40, unit: ' %' });
demo(slider, () => { slider.step = checked('steps') ? 10 : 1; });
