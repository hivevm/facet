/**
 * The anchor layout as the framework registers it, `h5-layout-anchor`
 * (ARCH-framework-and-designs §2). Its import also makes `layout="anchor"` known to the containers.
 */
import { LayoutAnchorElement } from './element';

export class H5LayoutAnchor extends LayoutAnchorElement {}

customElements.define('h5-layout-anchor', H5LayoutAnchor);
