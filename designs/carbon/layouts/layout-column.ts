import type { Entry } from '../../../components/shared/design';
import { layoutColumnFrame } from '../../../components/layouts/layout-column/frame';

/** The layout draws nothing: the frame alone, as in every design (CMP-layout-on-any-element §7). */
export const layoutColumn: Entry<'layout-column'> = { styles: [layoutColumnFrame] };
