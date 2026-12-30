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
export * from '../../components/values/checkbox/tag';
export * from '../../components/values/switch/tag';
export * from '../../components/values/segmented-button/tag';
export * from '../../components/values/area-checkbox/tag';
export * from '../../components/values/area-radio/tag';
export * from '../../components/values/slider/tag';
export * from '../../components/values/range-slider/tag';
export * from '../../components/values/progress/tag';
export * from '../../components/values/field-text/tag';
export * from '../../components/values/area-text/tag';
export * from '../../components/values/field-number/tag';
export * from '../../components/values/field-file/tag';
export * from '../../components/values/area-file/tag';
export * from '../../components/others/chip/tag';
export * from '../../components/values/field-date/tag';
export * from '../../components/values/field-time/tag';
export * from '../../components/values/field-color/tag';
export * from '../../components/values/field-date-range/tag';
export * from '../../components/values/select/tag';
export * from '../../components/values/field-option/tag';
export * from '../../components/values/area-chip/tag';
export * from '../../components/others/menu/tag';
export * from '../../components/views/list/tag';
export * from '../../components/views/tree/tag';
export * from '../../components/views/data-table/tag';
export * from '../../components/containers/dialog/tag';
export * from '../../components/containers/tabs/tag';
export * from '../../components/navigation/breadcrumbs/tag';
export * from '../../components/navigation/entry-list/tag';
export * from '../../components/others/tooltip/tag';
export * from '../../components/others/tag/tag';
export * from '../../components/others/snackbar/tag';
export * from '../../components/others/theme-editor/tag';

install(material);
