import { H5Button } from './renderers/material';
import { checked, demo } from '../../catalog/demo';

const button = new H5Button();
const icon = document.querySelector('#anatomy [slot="icon"]')!.cloneNode(true) as Element;
button.append('Save');
demo(button, () => { if (checked('icon')) button.prepend(icon); else icon.remove(); });
