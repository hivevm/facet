/**
 * The column layout as the framework registers it, `h5-layout-column`
 * (ARCH-framework-and-designs §2). Its import also makes `layout="column"` known to the containers.
 */
import { LayoutColumnElement } from './element';

export class H5LayoutColumn extends LayoutColumnElement {}

customElements.define('h5-layout-column', H5LayoutColumn);
