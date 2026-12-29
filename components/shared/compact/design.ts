/**
 * Compact as a design plugin (ARCH-framework-and-designs): an entry per component that has moved to
 * the plugin.
 */
import type { Design } from '../design';
import { button } from '../../actions/button/renderers/compact';
import { iconButton } from '../../actions/icon-button/renderers/compact';
import { badge } from '../../others/badge/renderers/compact';

export const compact: Design = { button, 'icon-button': iconButton, badge };
