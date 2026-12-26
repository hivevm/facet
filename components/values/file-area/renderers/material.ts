import { css } from 'lit';
import design from '../spec/design.json';
import { FileAreaElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { color } from '../../../shared/material/css';
// The chosen files are chips of this design.
import '../../../others/chip/renderers/material';

const d = design.sizes.default;
const { zone, dragging, file } = design.variants;
const c = design.colors;

export class H5FileArea extends FileAreaElement {
  protected readonly icons = { upload: icons.upload, file: icons.file };

  static styles = [css`
    :host { display: inline-block; width: 360px; max-width: 100%; vertical-align: top; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="field"] { display: flex; flex-direction: column; }
    [part="label"] { margin-bottom: ${px(d.labelGap)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; font-weight: 500; color: ${color(c.label)}; }
    [part="label"]:empty { display: none; }
    .error [part="label"] { color: ${color(c.error)}; }

    [part="zone"] {
      --line: ${color(zone.outline)}; --layer: ${color(c.hover)}; --opacity: 0%;
      display: flex; flex-direction: column; align-items: center; padding: ${px(d.padding)}; border-radius: ${px(d.radius)};
      outline: ${px(d.outline)} dashed var(--line); outline-offset: ${px(-d.outline)};
      background: color-mix(in srgb, var(--layer) var(--opacity), transparent); cursor: pointer; text-align: center;
    }
    [part="zone"]:hover { --opacity: 8%; }
    .error [part="zone"] { --line: ${color(c.error)}; }
    .dragging [part="zone"] { --line: ${color(dragging.outline)}; --layer: ${color(dragging.layer)}; --opacity: 8%; outline: ${px(d.outlineDrag)} solid var(--line); outline-offset: ${px(-d.outlineDrag)}; }
    [part="icon"] { width: ${px(d.icon)}; height: ${px(d.icon)}; margin-bottom: ${px(d.iconGap)}; fill: ${color(zone.icon)}; }
    .error [part="icon"] { fill: ${color(c.error)}; }

    [part="button"] {
      position: relative; box-sizing: border-box; height: ${px(d.buttonHeight)}; padding: 0 ${px(d.buttonPadding)}; border: 0; border-radius: ${px(d.buttonHeight / 2)};
      background: transparent; box-shadow: inset 0 0 0 ${px(d.outline)} ${color(zone.buttonOutline)}; color: ${color(zone.button)}; cursor: pointer;
      font: inherit; font-size: ${px(d.buttonFontSize)}; line-height: 20px; font-weight: 500; letter-spacing: .1px; outline: none;
    }
    /* The touch target is larger than the button. */
    [part="button"]::before { content: ""; position: absolute; inset: ${px((d.buttonHeight - design.minTouchTarget) / 2)} 0; }
    [part="button"]::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: currentColor; opacity: 0; pointer-events: none; }
    [part="button"]:hover::after { opacity: .08; }
    [part="button"]:is(:focus-visible, :active)::after { opacity: .1; }
    [part="button"]:focus-visible { outline: 3px solid ${color(c.focus)}; outline-offset: 2px; }
    [part="hint"] { margin-top: ${px(d.hintGap)}; font-size: ${px(d.hintSize)}; line-height: ${px(d.hintLineHeight)}; color: ${color(zone.hint)}; }

    [part="icon"][hidden], [part="files"][hidden] { display: none; }
    [part="choose"] { display: flex; flex-direction: column; align-items: center; }
    /* With files: the chips at the top of the area, below them button and hint in a row. */
    .with-files [part="zone"] { align-items: stretch; text-align: left; }
    .with-files [part="choose"] { flex-direction: row; flex-wrap: wrap; gap: 0 ${px(d.chooseGap)}; }
    .with-files [part="hint"] { margin-top: 0; }
    [part="files"] { display: flex; flex-wrap: wrap; gap: ${px(d.chipGap)}; margin-bottom: ${px(d.filesGap)}; }
    [part="file"] { max-width: 100%; }
    [part="file-icon"] { fill: ${color(file.icon)}; }
    [part="name"] { color: ${color(file.name)}; }
    [part="size"] { color: ${color(file.size)}; font-variant-numeric: tabular-nums; }

    [part="support"] { padding: ${px(d.supportGap)} ${px(d.supportPadding)} 0; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(c.error)}; }
    [part="support"].empty { display: none; }
    :host([disabled]) { opacity: .38; }
    :host([disabled]) [part="zone"] { pointer-events: none; }
    @media (forced-colors: active) {
      [part="zone"] { outline-color: CanvasText; }
      .dragging [part="zone"] { outline-color: Highlight; }
      [part="button"] { border: 1px solid ButtonText; }
      :is([part="icon"], [part="file-icon"]) { fill: CanvasText; }
    }
  `];
}

customElements.define('h5-file-area', H5FileArea);
