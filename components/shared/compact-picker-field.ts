import { css } from 'lit';
import { px } from './css';
import { color, focusRing, tint } from './compact';

interface PickerSize { padding: number; icon: number; iconTarget: number; iconGap: number }

/** Compact look of the input with a button in date field and time field, in addition to compact-field.ts. */
export const compactPickerFieldStyles = (d: PickerSize, c: { supporting: string; icon: string }) => css`
  [part="field"] { anchor-name: --field; }
  /* The button is larger than the icon and extends beyond its place on all sides. */
  [part="input"] { padding-right: ${px(d.iconGap - (d.iconTarget - d.icon) / 2)}; }
  [part="input"]::placeholder { color: ${color(c.supporting)}; opacity: 1; }
  [part="button"] {
    flex: none; box-sizing: border-box; width: ${px(d.iconTarget)}; height: ${px(d.iconTarget)}; margin: 0 ${px(d.padding - (d.iconTarget - d.icon) / 2)} 0 0;
    padding: ${px((d.iconTarget - d.icon) / 2)}; border: 0; border-radius: 4px; background: transparent; color: ${color(c.icon)}; cursor: pointer;
  }
  [part="button"]:hover { background: ${tint('transparent', 10)}; }
  [part="button"]:active { background: ${tint('transparent', 18)}; }
  [part="button"]:focus-visible { ${focusRing} outline-offset: 0; }
  [part="icon"] { display: block; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; }
`;
