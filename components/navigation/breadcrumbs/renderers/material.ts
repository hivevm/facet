import { css, html } from 'lit';
import design from '../spec/design.json';
import { BreadcrumbsElement } from '../element';
import { breadcrumbsFrame } from '../frame';
import { icons } from '../../../shared/material/icons';
import { color } from '../../../shared/material/css';
import '../../../actions/icon-button/renderers/material';
import '../../../others/menu/renderers/material';

const { breadcrumbs: b } = design.variants;

/**
 * Material 3 has no breadcrumbs: its type scale, colors, chevron and icon button
 * (CMP-navigation-category).
 */
export class H5Breadcrumbs extends BreadcrumbsElement {
  protected readonly separator = html`<svg viewBox="0 0 24 24">${icons.next}</svg>`;
  protected readonly more = icons.more;
  protected readonly moreSize = 'xs';
  static styles = [breadcrumbsFrame(design.sizes.default), css`
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); letter-spacing: 0.25px; }
    [part~="part"] { color: ${color(b.part)}; }
    [part~="current"] { color: ${color(b.current)}; font-weight: 500; }
    [part~="separator"] { color: ${color(b.separator)}; }
    :is(a, button)[part~="part"]:hover { text-decoration: underline; background: color-mix(in srgb, currentColor 8%, transparent); }
    :is(a, button)[part~="part"]:active { background: color-mix(in srgb, currentColor 12%, transparent); }
    :is(a, button)[part~="part"]:focus-visible { outline: 3px solid ${color(b.focus)}; outline-offset: 2px; }
  `];
}

customElements.define('h5-breadcrumbs', H5Breadcrumbs);
