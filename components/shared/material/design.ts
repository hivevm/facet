/**
 * Material 3 as a design plugin (ARCH-framework-and-designs): an entry per component that has moved
 * to the plugin.
 */
import type { Design } from '../design';
import { button } from '../../actions/button/renderers/material';
import { iconButton } from '../../actions/icon-button/renderers/material';
import { badge } from '../../others/badge/renderers/material';

export const material: Design = { button, 'icon-button': iconButton, badge };
