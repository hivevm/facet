/**
 * Carbon as a design plugin (ARCH-framework-and-designs): an entry per component that has moved to
 * the plugin.
 */
import type { Design } from '../design';
import { button } from '../../actions/button/renderers/carbon';
import { iconButton } from '../../actions/icon-button/renderers/carbon';
import { badge } from '../../others/badge/renderers/carbon';

export const carbon: Design = { button, 'icon-button': iconButton, badge };
