import type { LitElement } from 'lit';
import { checked, create, demo } from '../../../catalog/demo';

const button = create<LitElement & { toggle: boolean }>();
button.ariaLabel = 'Demo';
button.append(document.querySelector('#types svg')!.cloneNode(true));
demo(button, () => { button.toggle = checked('toggle'); });
