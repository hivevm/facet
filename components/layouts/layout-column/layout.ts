/**
 * The entry point `@hivevm/facet/layout-column`: from its import on, `layout="column"` arranges the
 * children of any element, and of a dialog or tabs (CMP-layout-on-any-element §3).
 */
import { layouts } from '../../shared/layout';
import { arrangePage } from '../../shared/layout-page';
import { column } from '../../shared/layouts/column';

layouts.add(column);
arrangePage();
