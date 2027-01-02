import type { Entry } from '../../../components/shared/design';
import { layoutAnchorFrame } from '../../../components/layouts/layout-anchor/frame';

/** The layout draws nothing: the frame alone, as in every design (CMP-layout-on-any-element §7). */
export const layoutAnchor: Entry<'layout-anchor'> = { styles: [layoutAnchorFrame] };
