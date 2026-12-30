import { css } from 'lit';
import design from './field-file.json';
import type { DesignEntry } from '../../../components/shared/design';
import { fieldFileFrame } from '../../../components/values/field-file/frame';
import { px } from '../../../components/shared/css';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { color } from '../css';
import { compactFieldStyles, compactSideStyles } from '../field';

const d = design.sizes.default;
const c = design.colors;

export const fieldFile: DesignEntry = {
  icons: { choose: icons.attach, ...iconRoles('file', 'clear') },
  styles: [compactFieldStyles(d, { ...c, ...design.variants.outlined }), compactSideStyles(d, c), fieldFileFrame(d), css`
    [part="chip"] {
      gap: ${px(d.chipGap)}; padding: 0 6px 0 ${px(d.chipGap)}; background: ${color(c.chip)}; color: ${color(c.chipText)};
      font-size: 12px; line-height: 16px;
    }
    [part="field"].dragging { --line: ${color(c.focus)}; --width: ${px(d.outlineFocus)}; }
    @media (forced-colors: active) { [part="chip"] { outline: 1px solid CanvasText; } }
  `],
};

