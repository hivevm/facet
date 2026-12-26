import { css, html } from 'lit';
import design from '../spec/design.json';
import { ThemeEditorElement, type EditorButton, type PaletteField } from '../element';
import type { ThemeScheme } from '../behavior';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { color } from '../../../shared/material/css';
import '../../../controls/button/renderers/material';
import '../../../controls/color-field/renderers/material';
import '../../../controls/icon-button/renderers/material';

const d = design.sizes.default;
const { editor } = design.variants;
const c = design.colors;

export class H5ThemeEditor extends ThemeEditorElement {
  // Checked by test/theme-editor.test.ts against the theme file.
  protected readonly scheme: ThemeScheme = design.scheme as unknown as ThemeScheme;
  protected readonly icons = { reset: icons.reset, image: icons.image, check: icons.check };

  protected colorField(f: PaletteField) {
    return html`<h5-color-field part=${f.part} variant="outlined" label=${f.label} supporting=${f.supporting} .value=${f.value}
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

  protected imageButton(b: EditorButton) {
    return html`<h5-button part="image" variant="outlined" ?disabled=${b.disabled} @click=${b.onClick}>
      <svg slot="icon" viewBox="0 0 24 24" aria-hidden="true">${this.icons.image}</svg>${b.label}
    </h5-button>`;
  }

  static styles = [css`
    :host { display: block; max-width: ${px(d.width)}; color: ${color(editor.text)}; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="label"] { margin-bottom: ${px(d.labelGap)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; color: ${color(c.label)}; }
    [part="label"]:empty { display: none; }
    [part="palettes"] { display: flex; flex-direction: column; gap: ${px(d.rowGap)}; }
    /* Source color, image and its colors: above the palettes, apart from them. */
    [part="derive"] {
      display: flex; flex-wrap: wrap; align-items: flex-start; gap: ${px(d.gap)};
      padding-bottom: ${px(d.deriveGap)}; margin-bottom: ${px(d.deriveGap - d.rowGap)}; border-bottom: 1px solid ${color(editor.divider)};
    }
    [part="source"] { flex: 0 1 ${px(d.fieldWidth)}; min-width: 0; }
    [part="image"] { margin-top: ${px(d.fieldTop + (d.fieldHeight - d.imageButton) / 2)}; }
    [part="suggestions"] { display: flex; gap: ${px(d.suggestionGap)}; margin-top: ${px(d.fieldTop + (d.fieldHeight - d.suggestion) / 2)}; }
    [part="suggestion"] {
      display: grid; place-items: center; width: ${px(d.suggestion)}; height: ${px(d.suggestion)}; padding: 0; border: 0; border-radius: 50%;
      box-shadow: inset 0 0 0 1px ${color(editor['tone-outline'])}; cursor: pointer;
    }
    [part="suggestion"] svg { width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; visibility: hidden; }
    [part="suggestion"][aria-pressed="true"] svg { visibility: visible; }
    [part="suggestion"]:focus-visible { outline: 3px solid ${color(editor.focus)}; outline-offset: 2px; }
    [part="suggestion"]:disabled { cursor: default; opacity: .38; }
    [part="status"] { flex-basis: 100%; font-size: ${px(d.statusSize)}; color: ${color(editor.status)}; }
    [part="status"]:empty { display: none; }
    /* Tones, field and button always in one row: the tones take the room that is left. */
    [part="palette"] { display: flex; align-items: flex-start; gap: ${px(d.gap)}; }
    [part="tones"] {
      display: flex; flex: 1 1 0; min-width: ${px(d.tonesMinWidth)}; height: ${px(d.toneHeight)}; margin-top: ${px(d.fieldTop + (d.fieldHeight - d.toneHeight) / 2)};
      border-radius: ${px(d.toneRadius)}; overflow: hidden; box-shadow: inset 0 0 0 1px ${color(editor['tone-outline'])};
    }
    [part="tone"] { flex: 1; }
    [part="field"] { flex: 0 0 ${px(d.fieldWidth)}; min-width: 0; }
    [part="reset"] { flex: none; margin-top: ${px(d.fieldTop + (d.fieldHeight - d.button) / 2)}; }
    [part="actions"] { margin-top: ${px(d.actionsGap)}; }
    @media (forced-colors: active) {
      [part="tones"], [part="suggestion"] { border: 1px solid CanvasText; forced-color-adjust: none; }
      [part="suggestion"]:focus-visible { outline-color: Highlight; }
    }
  `];
}

customElements.define('h5-theme-editor', H5ThemeEditor);
