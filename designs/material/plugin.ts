/**
 * Installs Material 3 and registers the components that have moved to the design plugin. A bridge
 * for the package and the bundle of one design, until the framework has a package of its own
 * (OPS-framework-and-design-packages).
 */
import { install } from '../../components/shared/design';
import { material } from './design';

export * from '../../components/actions/button/tag';
export * from '../../components/actions/icon-button/tag';
export * from '../../components/others/badge/tag';

install(material);
