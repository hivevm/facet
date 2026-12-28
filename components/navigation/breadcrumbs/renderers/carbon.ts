import { css } from 'lit';
import design from '../spec/design.carbon.json';
import { BreadcrumbsElement } from '../element';
import { breadcrumbsFrame } from '../frame';
import { icons } from '../../../shared/carbon/icons';
import { color, font } from '../../../shared/carbon/css';
import '../../../actions/icon-button/renderers/carbon';
import '../../../others/menu/renderers/carbon';

const { breadcrumbs: b } = design.variants;

/**
 * The breadcrumb of Carbon: links, a slash between them, the current page in the text color
 * (CMP-navigation-category).
 */
export class H5Breadcrumbs extends BreadcrumbsElement {
  protected readonly separator = '/';
  protected readonly more = icons.more;
  static styles = [breadcrumbsFrame(design.sizes.default), css`
    :host { font-family: ${font}; letter-spacing: 0.16px; }
    [part~="part"] { color: ${color(b.part)}; }
    [part~="current"] { color: ${color(b.current)}; }
    [part~="separator"] { color: ${color(b.separator)}; }
    :is(a, button)[part~="part"]:hover { text-decoration: underline; }
    :is(a, button)[part~="part"]:active { color: ${color(b.current)}; text-decoration: underline; }
    :is(a, button)[part~="part"]:focus-visible { outline: 1px solid ${color(b.focus)}; outline-offset: 0; }
  `];
}

customElements.define('h5-breadcrumbs', H5Breadcrumbs);
