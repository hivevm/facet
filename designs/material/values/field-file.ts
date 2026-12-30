import { css } from 'lit';
import design from './field-file.json';
import type { DesignEntry } from '../../../components/shared/design';
import { fieldFileFrame } from '../../../components/values/field-file/frame';
import { px } from '../../../components/shared/css';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { color } from '../css';
import { fieldStyles, sideStyles } from '../field';

const d = design.sizes.default;
const c = design.colors;

export const fieldFile: DesignEntry = {
  // Filled unless the page says else (DSGN-designs-share-one-interface §3).
  defaults: { variant: 'filled' },
  icons: { choose: icons.attach, ...iconRoles('file', 'clear') },
  styles: [fieldStyles(d, design.variants, c), sideStyles(d, c), fieldFileFrame(d), css`
    /* The chip on the line of the input text. */
    .control { padding-top: ${px(d.height - d.paddingBlock - d.lineHeight + (d.lineHeight - d.chipHeight) / 2)};
      padding-bottom: ${px(d.paddingBlock + (d.lineHeight - d.chipHeight) / 2)}; }
    [part="chip"] {
      gap: ${px(d.chipGap * 2)}; padding: 0 ${px(d.chipGap * 2)} 0 ${px(d.chipGap)}; border: 1px solid ${color(c.chip)};
      color: ${color(c.chipText)}; font-size: 14px; line-height: 20px; font-weight: 500;
    }
    [part="field"].dragging { --line: ${color(c.focus)}; --width: ${px(d.outlineFocus)}; --layer: 10%; }
    [part="support"].empty { display: none; }
    @media (forced-colors: active) { [part="chip"] { border-color: CanvasText; } }
  `],
};

