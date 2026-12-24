import { H5Switch } from './renderers/material';
import { demo } from '../../catalog/demo';

const el = new H5Switch();
el.ariaLabel = 'Demo';
el.checked = true;
const stage = document.querySelector<HTMLElement>('#stage')!;
demo(el, () => { stage.dataset.variant = el.checked ? 'on' : 'off'; });
