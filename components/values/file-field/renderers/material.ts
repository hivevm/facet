import { css } from 'lit';
import design from '../spec/design.json';
import { FileFieldElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { color } from '../../../shared/material/css';

const d = design.sizes.default;
const { zone, dragging, file } = design.variants;
const c = design.colors;

export class H5FileField extends FileFieldElement {
  protected readonly icons = { upload: icons.upload, file: icons.file, remove: icons.close };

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

    [part="files"] { margin: 0; padding: 0; list-style: none; }
    [part="file"] {
      display: flex; align-items: center; gap: ${px(d.itemGap)}; height: ${px(d.itemHeight)}; padding-left: ${px(d.itemPadding)};
      font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)};
    }
    [part="file-icon"] { flex: none; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: ${color(file.icon)}; }
    [part="name"] { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: ${color(file.name)}; }
    [part="size"] { flex: none; font-size: ${px(d.sizeSize)}; line-height: 20px; color: ${color(file.size)}; font-variant-numeric: tabular-nums; }
    [part="remove"] {
      position: relative; flex: none; display: grid; place-items: center; width: ${px(d.remove)}; height: ${px(d.remove)};
      margin: ${px((design.minTouchTarget - d.remove) / 2)}; padding: 0; border: 0; border-radius: 50%; background: transparent; color: ${color(file.remove)}; cursor: pointer; outline: none;
    }
    [part="remove"] svg { width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; }
    [part="remove"]::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: currentColor; opacity: 0; }
    [part="remove"]:hover::after { opacity: .08; }
    [part="remove"]:is(:focus-visible, :active)::after { opacity: .1; }
    [part="remove"]:focus-visible { outline: 3px solid ${color(c.focus)}; outline-offset: 2px; }

    [part="support"] { padding: ${px(d.supportGap)} ${px(d.itemPadding)} 0; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(c.error)}; }
    [part="support"].empty { display: none; }
    :host([disabled]) { opacity: .38; }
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
