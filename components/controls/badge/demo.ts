import type { BadgeElement } from './element';
import type { FieldTextElement } from '../../controls/field-text/element';
import { create, demo, icon } from '../../../catalog/demo';

const badge = create<BadgeElement>();
const value = document.querySelector<FieldTextElement>('#value')!;
badge.append(icon('#types svg'));
badge.style.cssText = 'width: 24px; height: 24px';
const update = () => { badge.value = value.value; };
value.addEventListener('input', update);
demo(badge, update);
