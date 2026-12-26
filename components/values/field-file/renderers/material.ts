import { css } from 'lit';
import design from '../spec/design.json';
import { FieldFileElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { color } from '../../../shared/material/css';
import { fieldStyles, sideStyles } from '../../../shared/material/field';

const d = design.sizes.default;
const c = design.colors;

export class H5FieldFile extends FieldFileElement {
  protected readonly icons = { choose: icons.attach, file: icons.file, clear: icons.cancel };
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, c), sideStyles(d, c), css`
    /* The chip takes the place of the input text, on its line. */
    .control { display: flex; align-items: center; padding-top: ${px(d.height - d.paddingBlock - d.lineHeight + (d.lineHeight - d.chipHeight) / 2)};
      padding-bottom: ${px(d.paddingBlock + (d.lineHeight - d.chipHeight) / 2)}; cursor: pointer; }
    [part="chip"] {
      display: inline-flex; align-items: center; gap: ${px(d.chipGap * 2)}; box-sizing: border-box; max-width: 100%; height: ${px(d.chipHeight)};
      padding: 0 ${px(d.chipGap * 2)} 0 ${px(d.chipGap)}; border: 1px solid ${color(c.chip)}; border-radius: ${px(d.chipRadius)};
      color: ${color(c.chipText)}; font-size: 14px; line-height: 20px; font-weight: 500;
    }
    [part="file-icon"] { flex: none; width: ${px(d.chipIcon)}; height: ${px(d.chipIcon)}; fill: currentColor; }
    [part="chip-label"] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    [part="field"].dragging { --line: ${color(c.focus)}; --width: ${px(d.outlineFocus)}; --layer: 10%; }
    [part="support"].empty { display: none; }
    @media (forced-colors: active) { [part="chip"] { border-color: CanvasText; } }
  `];
}

customElements.define('h5-field-file', H5FieldFile);
