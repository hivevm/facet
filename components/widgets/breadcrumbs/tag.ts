/**
 * The breadcrumbs as the framework registers it, `h5-breadcrumbs`. The installed design draws it
 * (ARCH-framework-and-designs §2), and the menu with the folded parts and its button.
 */
import { BreadcrumbsElement } from './element';
import '../../widgets/menu/tag';
import '../../controls/icon-button/tag';

export class H5Breadcrumbs extends BreadcrumbsElement {}

customElements.define('h5-breadcrumbs', H5Breadcrumbs);
