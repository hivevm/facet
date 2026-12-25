import './renderers/material';
import './renderers/compact';
import '../text-field/renderers/material';
import '../text-field/renderers/compact';
import type { BadgeElement } from './element';
import type { TextFieldElement } from '../text-field/element';
import { create, demo } from '../../catalog/demo';

const badge = create<BadgeElement>();
const value = document.querySelector<TextFieldElement>('#value')!;
badge.append(document.querySelector('#types svg')!.cloneNode(true));
badge.style.cssText = 'width: 24px; height: 24px';
const update = () => { badge.value = value.value; };
value.addEventListener('input', update);
demo(badge, update);
