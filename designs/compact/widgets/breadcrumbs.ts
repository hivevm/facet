import { css } from 'lit';
import design from './breadcrumbs.json';
import type { Entry } from '../../../components/shared/design';
import { breadcrumbsFrame } from '../../../components/widgets/breadcrumbs/frame';
import { icons } from '../icons';
import { color, focusRing, font } from '../css';

const { breadcrumbs: b } = design.variants;

/**
 * The path above an editor: muted parts, a chevron between them
 * (CMP-entry-list-and-breadcrumbs).
 */
export const breadcrumbs: Entry<'breadcrumbs'> = {
  icons: { separator: icons.next, more: icons.more },
  styles: [breadcrumbsFrame(design.sizes.default), css`
    :host { font-family: ${font}; }
    [part~="part"] { color: ${color(b.part)}; }
    [part~="current"] { color: ${color(b.current)}; }
    [part~="separator"] { color: ${color(b.separator)}; }
    :is(a, button)[part~="part"]:hover { color: ${color(b.current)}; background: color-mix(in srgb, currentColor 6%, transparent); }
    :is(a, button)[part~="part"]:active { background: color-mix(in srgb, currentColor 12%, transparent); }
    :is(a, button)[part~="part"]:focus-visible { ${focusRing} }
  `],
};
