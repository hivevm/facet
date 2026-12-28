import { css, html } from 'lit';
import design from '../spec/design.compact.json';
import { BreadcrumbsElement } from '../element';
import { breadcrumbsFrame } from '../frame';
import { icons } from '../../../shared/compact/icons';
import { color, focusRing, font } from '../../../shared/compact/css';
import '../../../actions/icon-button/renderers/compact';
import '../../../others/menu/renderers/compact';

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
