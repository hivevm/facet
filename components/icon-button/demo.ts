import './renderers/material';
import './renderers/compact';
import { create, demo } from '../../catalog/demo';

const button = create();
button.ariaLabel = 'Demo';
button.append(document.querySelector('#types svg')!.cloneNode(true));
demo(button);
