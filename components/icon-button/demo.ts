import { H5IconButton } from './renderers/material';
import { demo } from '../../catalog/demo';

const button = new H5IconButton();
button.ariaLabel = 'Menu';
button.append(document.querySelector('#types svg')!.cloneNode(true));
demo(button);
