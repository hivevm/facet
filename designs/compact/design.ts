/**
 * Compact as a design plugin (ARCH-framework-and-designs): an entry per component that has moved to
 * the plugin.
 */
import type { Design } from '../../components/shared/design';
import { button } from './actions/button';
import { iconButton } from './actions/icon-button';
import { badge } from './others/badge';

export const compact: Design = { button, 'icon-button': iconButton, badge };
