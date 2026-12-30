import { css } from 'lit';
import design from './theme-editor.json';
import type { DesignEntry } from '../../../components/shared/design';
import type { ThemeScheme } from '../../../components/others/theme-editor/behavior';
import { themeEditorFrame } from '../../../components/others/theme-editor/frame';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { color } from '../css';

const d = design.sizes.default;
const { editor } = design.variants;
const c = design.colors;

export const themeEditor: DesignEntry = {
  icons: { reset: icons.reset, image: icons.image, ...iconRoles('check') },
  options: {
    // Checked by test/theme-editor.test.ts against the theme file.
    scheme: design.scheme as unknown as ThemeScheme,
    field: { variant: 'outlined' },
    buttons: { resetAll: { variant: 'text' }, image: { variant: 'outlined' } },
  },
  styles: [themeEditorFrame(d), css`
    :host { color: ${color(editor.text)}; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="label"] { color: ${color(c.label)}; }
    /* The line between the source color and the palettes. */
    [part="derive"] { border-bottom: 1px solid ${color(editor.divider)}; }
    [part="suggestion"] { border-radius: 50%; box-shadow: inset 0 0 0 1px ${color(editor['tone-outline'])}; }
    [part="suggestion"]:focus-visible { outline: 3px solid ${color(editor.focus)}; outline-offset: 2px; }
    [part="suggestion"]:disabled { opacity: .38; }
    [part="status"] { color: ${color(editor.status)}; }
    [part="tones"] { box-shadow: inset 0 0 0 1px ${color(editor['tone-outline'])}; }
    @media (forced-colors: active) {
      [part="tones"], [part="suggestion"] { border: 1px solid CanvasText; forced-color-adjust: none; }
      [part="suggestion"]:focus-visible { outline-color: Highlight; }
    }
  `],
};
