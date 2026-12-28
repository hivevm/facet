import type { LitElement } from 'lit';
import { checked, create, demo } from '../../../catalog/demo';

const button = create<LitElement & { tone: string | null; toggle: boolean }>();
button.ariaLabel = 'Demo';
button.append(document.querySelector('#types svg')!.cloneNode(true));
demo(button, () => { button.tone = checked('tone') ? 'error' : null; button.toggle = checked('toggle'); });
