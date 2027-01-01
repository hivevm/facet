/**
 * The entry of the bundle of the virtual screen reader, which the test of the same name builds
 * and puts into the page (ACC-virtual-screen-reader).
 */
import { virtual } from '@guidepup/virtual-screen-reader';

(window as unknown as { virtual: typeof virtual }).virtual = virtual;
