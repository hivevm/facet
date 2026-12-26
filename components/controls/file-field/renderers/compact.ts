import { css } from 'lit';
import design from '../spec/design.compact.json';
import { FileFieldElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/compact/icons';
import { color, focusRing, font, tint } from '../../../shared/compact/css';

const d = design.sizes.default;
const { zone, dragging, file } = design.variants;
const c = design.colors;

export class H5FileField extends FileFieldElement {
  protected readonly icons = { upload: icons.upload, file: icons.file, remove: icons.close };

  static styles = [css`
    :host { display: inline-block; width: 320px; max-width: 100%; vertical-align: top; font-family: ${font}; }
    [part="field"] { display: flex; flex-direction: column; }
    [part="label"] { margin-bottom: ${px(d.labelGap)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; font-weight: 500; color: ${color(c.label)}; }
    [part="label"]:empty { display: none; }

    [part="zone"] {
      --line: ${color(zone.outline)};
      display: flex; flex-direction: column; align-items: center; padding: ${px(d.padding)}; border-radius: ${px(d.radius)};
      background: ${color(zone.container)}; outline: ${px(d.outline)} dashed var(--line); outline-offset: ${px(-d.outline)}; cursor: pointer; text-align: center;
    }
    [part="zone"]:hover { --line: ${color(c.hover)}; }
    .error [part="zone"] { --line: ${color(c.error)}; }
    .dragging [part="zone"] { --line: ${color(dragging.outline)}; background: ${color(dragging.container)}; outline: ${px(d.outlineDrag)} solid var(--line); outline-offset: ${px(-d.outlineDrag)}; }
    [part="icon"] { width: ${px(d.icon)}; height: ${px(d.icon)}; margin-bottom: ${px(d.iconGap)}; fill: ${color(zone.icon)}; }

    [part="button"] {
      box-sizing: border-box; height: ${px(d.buttonHeight)}; padding: 0 ${px(d.buttonPadding)}; border: 0; border-radius: ${px(d.buttonRadius)};
      --container: ${color(zone.container)}; background: var(--container); box-shadow: inset 0 0 0 ${px(d.outline)} ${color(zone.buttonOutline)}; color: ${color(zone.button)}; cursor: pointer;
      font: inherit; font-size: ${px(d.buttonFontSize)}; line-height: 20px; outline: none;
    }
    [part="button"]:hover { background: ${tint('var(--container)', 6)}; }
    [part="button"]:active { background: ${tint('var(--container)', 12)}; }
    [part="button"]:focus-visible { ${focusRing} }
    [part="hint"] { margin-top: ${px(d.hintGap)}; font-size: ${px(d.hintSize)}; line-height: ${px(d.hintLineHeight)}; color: ${color(zone.hint)}; }

    [part="files"] { margin: 0; padding: 0; list-style: none; }
    [part="files"]:not(.empty) { padding-top: ${px(d.supportGap)}; }
    [part="file"] {
      display: flex; align-items: center; gap: ${px(d.itemGap)}; height: ${px(d.itemHeight)}; padding: 0 ${px((d.itemHeight - d.remove) / 2)} 0 ${px(d.itemPadding)};
      font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)};
    }
    [part="file-icon"] { flex: none; width: ${px(d.fileIcon)}; height: ${px(d.fileIcon)}; fill: ${color(file.icon)}; }
    [part="name"] { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: ${color(file.name)}; }
    [part="size"] { flex: none; font-size: ${px(d.sizeSize)}; line-height: 16px; color: ${color(file.size)}; font-variant-numeric: tabular-nums; }
    [part="remove"] {
      flex: none; display: grid; place-items: center; width: ${px(d.remove)}; height: ${px(d.remove)}; padding: 0; border: 0; border-radius: 6px;
      background: transparent; color: ${color(file.remove)}; cursor: pointer; outline: none;
    }
    [part="remove"] svg { width: ${px(d.removeIcon)}; height: ${px(d.removeIcon)}; fill: currentColor; }
    [part="remove"]:hover { background: ${tint('transparent', 10)}; }
    [part="remove"]:active { background: ${tint('transparent', 16)}; }
    [part="remove"]:focus-visible { ${focusRing} }

    [part="support"] { padding-top: ${px(d.supportGap)}; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(c.error)}; }
    [part="support"].empty { display: none; }
    :host([disabled]) { opacity: .45; }
    :host([disabled]) :is([part="zone"], [part="file"]) { pointer-events: none; }
    @media (forced-colors: active) {
      [part="zone"] { outline-color: CanvasText; }
      .dragging [part="zone"] { outline-color: Highlight; }
      [part="button"] { border: 1px solid ButtonText; }
      :is([part="icon"], [part="file-icon"], [part="remove"] svg) { fill: CanvasText; }
    }
  `];
}

customElements.define('h5-file-field', H5FileField);
