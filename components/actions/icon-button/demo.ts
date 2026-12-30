import type { LitElement } from 'lit';
import { checked, create, demo, icon } from '../../../catalog/demo';

const button = create<LitElement & { tone: string | null; toggle: boolean }>();
button.ariaLabel = 'Demo';
button.append(icon('#types svg'));
demo(button, () => { button.tone = checked('tone') ? 'error' : null; button.toggle = checked('toggle'); });
