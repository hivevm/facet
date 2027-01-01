/**
 * The snackbar as the framework registers it, `h5-snackbar`. The installed design draws it
 * (ARCH-framework-and-designs §2), and its buttons.
 */
import { SnackbarElement } from './element';
import '../../controls/button/tag';
import '../../controls/icon-button/tag';

export class H5Snackbar extends SnackbarElement {}

customElements.define('h5-snackbar', H5Snackbar);
