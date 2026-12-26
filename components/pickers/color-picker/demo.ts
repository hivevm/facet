import type { ColorPickerElement } from './element';
import { create, demo } from '../../../catalog/demo';

const picker = create<ColorPickerElement>();
picker.value = '#6750a4';
demo(picker);
