import { css } from 'lit';
import design from '../spec/design.compact.json';
import { FileFieldElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/compact/icons';
import { color } from '../../../shared/compact/css';
import { compactFieldStyles, compactSideStyles } from '../../../shared/compact/field';

const d = design.sizes.default;
const c = design.colors;

export class H5FileField extends FileFieldElement {
  protected readonly icons = { choose: icons.attach, file: icons.file, clear: icons.close };
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...c, ...design.variants.outlined }), compactSideStyles(d, c), css`
    /* The chip takes the place of the input text. */
    .control { display: flex; align-items: center; cursor: pointer; }
    [part="chip"] {
      display: inline-flex; align-items: center; gap: ${px(d.chipGap)}; box-sizing: border-box; max-width: 100%; height: ${px(d.chipHeight)};
      padding: 0 6px 0 ${px(d.chipGap)}; border-radius: ${px(d.chipRadius)}; background: ${color(c.chip)}; color: ${color(c.chipText)};
      font-size: 12px; line-height: 16px;
    }
    [part="file-icon"] { flex: none; width: ${px(d.chipIcon)}; height: ${px(d.chipIcon)}; fill: currentColor; }
    [part="chip-label"] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    [part="field"].dragging { --line: ${color(c.focus)}; --width: ${px(d.outlineFocus)}; }
    @media (forced-colors: active) { [part="chip"] { outline: 1px solid CanvasText; } }
  `];
}

customElements.define('h5-file-field', H5FileField);
