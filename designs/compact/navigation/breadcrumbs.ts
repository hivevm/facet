import { css, html } from 'lit';
import design from './breadcrumbs.json';
import { BreadcrumbsElement } from '../../../components/navigation/breadcrumbs/element';
import { breadcrumbsFrame } from '../../../components/navigation/breadcrumbs/frame';
import { icons } from '../icons';
import { color, focusRing, font } from '../css';
import '../plugin';
import '../others/menu';

const { breadcrumbs: b } = design.variants;

/** The path above an editor: muted parts, a chevron between them (CMP-navigation-category). */
export class H5Breadcrumbs extends BreadcrumbsElement {
  protected readonly separator = html`<svg viewBox="0 0 24 24">${icons.next}</svg>`;
  protected readonly more = icons.more;
  static styles = [breadcrumbsFrame(design.sizes.default), css`
    :host { font-family: ${font}; }
    [part~="part"] { color: ${color(b.part)}; }
    [part~="current"] { color: ${color(b.current)}; }
    [part~="separator"] { color: ${color(b.separator)}; }
    :is(a, button)[part~="part"]:hover { color: ${color(b.current)}; background: color-mix(in srgb, currentColor 6%, transparent); }
    :is(a, button)[part~="part"]:active { background: color-mix(in srgb, currentColor 12%, transparent); }
    :is(a, button)[part~="part"]:focus-visible { ${focusRing} }
  `];
}

customElements.define('h5-breadcrumbs', H5Breadcrumbs);
