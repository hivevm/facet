import { css } from 'lit';
import design from './breadcrumbs.json';
import type { Entry } from '../../../components/shared/design';
import { breadcrumbsFrame } from '../../../components/widgets/breadcrumbs/frame';
import { icons } from '../icons';
import { color } from '../css';

const { breadcrumbs: b } = design.variants;

/**
 * Material 3 has no breadcrumbs: its type scale, colors, chevron and icon button
 * (CMP-breadcrumbs-and-entry-list).
 */
export const breadcrumbs: Entry<'breadcrumbs'> = {
  icons: { separator: icons.next, more: icons.more },
  options: { moreSize: 'xs' },
  styles: [breadcrumbsFrame(design.sizes.default), css`
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); letter-spacing: 0.25px; }
    [part~="part"] { color: ${color(b.part)}; }
    [part~="current"] { color: ${color(b.current)}; font-weight: 500; }
    [part~="separator"] { color: ${color(b.separator)}; }
    :is(a, button)[part~="part"]:hover { text-decoration: underline; background: color-mix(in srgb, currentColor 8%, transparent); }
    :is(a, button)[part~="part"]:active { background: color-mix(in srgb, currentColor 12%, transparent); }
    :is(a, button)[part~="part"]:focus-visible { outline: 3px solid ${color(b.focus)}; outline-offset: 2px; }
  `],
};
