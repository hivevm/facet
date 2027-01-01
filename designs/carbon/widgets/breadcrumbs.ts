import { css } from 'lit';
import design from './breadcrumbs.json';
import type { Entry } from '../../../components/shared/design';
import { breadcrumbsFrame } from '../../../components/widgets/breadcrumbs/frame';
import { icons } from '../icons';
import { color, font } from '../css';

const { breadcrumbs: b } = design.variants;

/**
 * The breadcrumb of Carbon: links, a slash between them, the current page in the text color
 * (CMP-entry-list-and-breadcrumbs).
 */
export const breadcrumbs: Entry<'breadcrumbs'> = {
  icons: { more: icons.more },
  styles: [breadcrumbsFrame(design.sizes.default), css`
    :host { font-family: ${font}; letter-spacing: 0.16px; }
    [part~="part"] { color: ${color(b.part)}; }
    [part~="current"] { color: ${color(b.current)}; }
    [part~="separator"] { color: ${color(b.separator)}; }
    :is(a, button)[part~="part"]:hover { text-decoration: underline; }
    :is(a, button)[part~="part"]:active { color: ${color(b.current)}; text-decoration: underline; }
    :is(a, button)[part~="part"]:focus-visible { outline: 1px solid ${color(b.focus)}; outline-offset: 0; }
  `],
};
