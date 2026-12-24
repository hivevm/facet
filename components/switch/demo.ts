import './renderers/material';
import './renderers/compact';
import type { SwitchElement } from './element';
import { create, demo } from '../../catalog/demo';

const el = create<SwitchElement>();
el.ariaLabel = 'Demo';
el.checked = true;
const stage = document.querySelector<HTMLElement>('#stage')!;
demo(el, () => { stage.dataset.variant = el.checked ? 'on' : 'off'; });
