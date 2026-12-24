import './renderers/material';
import './renderers/compact';
import { checked, create, demo } from '../../catalog/demo';

const button = create();
const icon = document.querySelector('#anatomy [slot="icon"]')!.cloneNode(true) as Element;
button.append('Save');
demo(button, () => { if (checked('icon')) button.prepend(icon); else icon.remove(); });
