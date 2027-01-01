/**
 * The theme editor as the framework registers it, `h5-theme-editor`. The installed design draws it
 * (ARCH-framework-and-designs §2), and its color fields and buttons.
 */
import { ThemeEditorElement } from './element';
import '../../controls/field-color/tag';
import '../../controls/button/tag';
import '../../controls/icon-button/tag';

export class H5ThemeEditor extends ThemeEditorElement {}

customElements.define('h5-theme-editor', H5ThemeEditor);
