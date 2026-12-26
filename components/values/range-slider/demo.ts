import type { RangeSliderElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

const slider = create<RangeSliderElement>();
Object.assign(slider, { label: 'Price', start: 20, end: 80, unit: ' €' });
demo(slider, () => { slider.step = checked('steps') ? 10 : 1; });
