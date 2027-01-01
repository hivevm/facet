import { css } from 'lit';
import { px } from '../../components/shared/css';
import { optionListForced, optionListFrame } from '../../components/shared/pickers/option-list/frame';
import { color } from './css';
import { compactMenuStyles } from './menu';
import design from './pickers/option-list.json';

const d = design.sizes.default;
const c = design.variants.list;

/**
 * Compact look of the option list (shared/pickers/option-list/view.ts) of select, option field and
 * time field. Sizes and colors: its specification. fieldHeight: the height of the field, for the
 * room the list leaves below or above it.
 */
export const compactOptionListStyles = (fieldHeight: number) => [compactMenuStyles({ ...d, menuPadding: d.padding, labelSize: d.groupSize }, c), optionListFrame(d, fieldHeight), css`
  /* Check mark of a chosen option. The others keep its place free. */
  [part="option"]::after {
    content: ""; box-sizing: border-box; flex: none; width: 6px; height: 11px; margin: -3px 3px 0 ${px(d.checkGap)}; border: solid; border-width: 0 2px 2px 0;
    transform: rotate(45deg); visibility: hidden;
  }
  [part="option"][aria-selected="true"]::after { visibility: visible; }
  /* The option marked in a list of completions is no value chosen
     (CMP-text-completions-and-suggestion). */
  [part="menu"].completions [part="option"]::after { visibility: hidden; }
  [part="option"].active { background: ${color(c.active)}; }
  ${optionListForced}
`];
