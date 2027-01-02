/**
 * The entry point `@hivevm/facet/layout-anchor`: from its import on, `layout="anchor"` arranges the
 * children of any element, and of a dialog or tabs (CMP-layout-on-any-element §3).
 */
import { layouts } from '../../shared/layout';
import { arrangePage } from '../../shared/layout-page';
import { anchor } from '../../shared/layouts/anchor';

layouts.add(anchor);
arrangePage();
