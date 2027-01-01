import { css } from 'lit';
import { px } from '../../shared/css';
import { optionFieldHeadless } from '../field-option/frame';

interface AreaChipSize {
  chipGap: number; padding: number; iconTarget: number; icon: number;
  /** Height of a chip, and the room above and below the line of chips and input. */
  chip: number; top: number; bottom: number;
}

/**
 * Lays out the field of the chip area. The same in every design: the area is 360 px wide where
 * there is room; the chips and the input share the lines of the field, which grows with them; icon
 * and buttons stay beside the first line, and the field leaves room for the leading icon; a chip is
 * never wider than the field. The heights of chip and line, the padding of field and input
 * otherwise, the type, colors, the focus and the dimming are the design's.
 */
export const areaChipFrame = (d: AreaChipSize) => css`
  :host { width: 360px; max-width: 100%; vertical-align: top; }
  .control { text-overflow: ellipsis; }
  [part="field"] {
    anchor-name: --field; flex-wrap: wrap; align-content: flex-start; gap: ${px(d.chipGap)}; box-sizing: border-box; height: auto;
    min-height: ${px(d.top + d.chip + d.bottom)};
  }
  [part="field"].with-leading { padding-left: calc(${px(d.padding)} + var(--leading)); }
  :is([part="leading"], .trailing) { position: absolute; top: ${px(d.top + d.chip / 2)}; transform: translateY(-50%); margin: 0; }
  [part="leading"] { left: ${px(d.padding)}; }
  .trailing { right: ${px(d.padding - (d.iconTarget - d.icon) / 2)}; }
  :host [part="field"] > .control { flex: 1 1 64px; width: auto; min-width: 64px; height: ${px(d.chip)}; }
  [part="chips"] { display: contents; }
  [part="chip"] { max-width: 100%; }
`;

/**
 * The chip area without a design (ARCH-framework-and-designs §5): the chips of the framework on the
 * line above the input, the rest as the option field.
 */
export const areaChipHeadless = [optionFieldHeadless, css`
  [part="chip"] { max-width: 100%; }
`];
