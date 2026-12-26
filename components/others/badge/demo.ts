import type { BadgeElement } from './element';
import type { FieldTextElement } from '../../values/field-text/element';
import { create, demo } from '../../../catalog/demo';

const badge = create<BadgeElement>();
const value = document.querySelector<FieldTextElement>('#value')!;
badge.append(document.querySelector('#types svg')!.cloneNode(true));
badge.style.cssText = 'width: 24px; height: 24px';
const update = () => { badge.value = value.value; };
value.addEventListener('input', update);
demo(badge, update);
