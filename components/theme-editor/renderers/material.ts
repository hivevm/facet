import { css, html } from 'lit';
import design from '../spec/design.json';
import { ThemeEditorElement, type EditorButton, type PaletteField } from '../element';
import type { ThemeScheme } from '../behavior';
import { px } from '../../shared/css';
import { icons } from '../../shared/material/icons';
import { color } from '../../shared/material/css';
import '../../button/renderers/material';
import '../../color-field/renderers/material';
import '../../icon-button/renderers/material';

const d = design.sizes.default;
const { editor } = design.variants;
const c = design.colors;

export class H5ThemeEditor extends ThemeEditorElement {
  // Checked by test/theme-editor.test.ts against the theme file.
  protected readonly scheme: ThemeScheme = design.scheme as unknown as ThemeScheme;
  protected readonly icons = { reset: icons.reset };

  protected colorField(f: PaletteField) {
    return html`<h5-color-field part="field" variant="outlined" label=${f.label} supporting=${f.supporting} .value=${f.value}
      ?disabled=${f.disabled} @input=${f.onInput} @change=${f.onChange}></h5-color-field>`;
  }

  protected resetButton(b: EditorButton) {
    return html`<h5-icon-button part="reset" aria-label=${b.label} ?disabled=${b.disabled} @click=${b.onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true">${this.icons.reset}</svg>
    </h5-icon-button>`;
  }

  protected resetAllButton(b: EditorButton) {
    return html`<h5-button part="reset-all" variant="text" ?disabled=${b.disabled} @click=${b.onClick}>${b.label}</h5-button>`;
  }

  static styles = [css`
    :host { display: block; max-width: ${px(d.width)}; color: ${color(editor.text)}; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="label"] { margin-bottom: ${px(d.labelGap)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; color: ${color(c.label)}; }
    [part="label"]:empty { display: none; }
    [part="palettes"] { display: flex; flex-direction: column; gap: ${px(d.rowGap)}; }
    /* Field, tones and button in one row, below each other where there is no room. */
    [part="palette"] { display: flex; flex-wrap: wrap; align-items: flex-start; gap: ${px(d.gap)}; }
    [part="field"] { flex: 0 1 ${px(d.fieldWidth)}; min-width: 0; }
    [part="tones"] {
      display: flex; flex: 1 1 ${px(d.fieldWidth)}; height: ${px(d.toneHeight)}; margin-top: ${px(d.fieldTop + (d.fieldHeight - d.toneHeight) / 2)};
      border-radius: ${px(d.toneRadius)}; overflow: hidden; box-shadow: inset 0 0 0 1px ${color(editor['tone-outline'])};
    }
    [part="tone"] { flex: 1; }
    [part="reset"] { margin-top: ${px(d.fieldTop + (d.fieldHeight - d.button) / 2)}; }
    [part="actions"] { margin-top: ${px(d.actionsGap)}; }
    @media (forced-colors: active) {
      [part="tones"] { border: 1px solid CanvasText; forced-color-adjust: none; }
    }
  `];
}

customElements.define('h5-theme-editor', H5ThemeEditor);
