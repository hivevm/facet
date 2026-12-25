import './renderers/material';
import './renderers/compact';
import '../slider/renderers/material';
import '../slider/renderers/compact';
import type { ProgressElement } from './element';
import type { SliderElement } from '../slider/element';
import { checked, create, demo } from '../../catalog/demo';

const progress = create<ProgressElement>();
const slider = document.querySelector<SliderElement>('#value')!;
progress.ariaLabel = 'Demo';
progress.style.width = '260px';
const update = () => {
  slider.disabled = checked('unknown');
  progress.value = checked('unknown') ? null : slider.value;
};
slider.addEventListener('input', update);
demo(progress, () => {
  progress.style.width = progress.variant === 'linear' ? '260px' : '';
  update();
});
