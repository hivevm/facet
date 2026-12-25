import { css } from 'lit';
import { px } from '../css';
import { color } from './css';

interface PickerSize { padding: number; icon: number; iconTarget: number; iconGap: number }

/** Material look of the input with a button in date field and time field, in addition to field.ts. */
export const pickerFieldStyles = (d: PickerSize, c: { label: string; icon: string; error: string }) => css`
  [part="field"] { anchor-name: --field; }
  [part="input"] { padding-right: ${px(d.padding + d.icon + d.iconGap)}; }
  /* Without the focus, the label is in its place. */
  [part="input"]::placeholder { color: ${color(c.label)}; opacity: 0; }
  [part="input"]:focus::placeholder { opacity: 1; }
  [part="label"] { max-width: calc(100% - ${px(2 * d.padding + d.icon + d.iconGap)}); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  [part="button"] {
    position: absolute; top: 50%; right: ${px(d.padding - (d.iconTarget - d.icon) / 2)}; transform: translateY(-50%); box-sizing: border-box;
    width: ${px(d.iconTarget)}; height: ${px(d.iconTarget)}; margin: 0; padding: ${px((d.iconTarget - d.icon) / 2)};
    border: 0; border-radius: 50%; background: transparent; color: ${color(c.icon)}; cursor: pointer;
  }
  [part="button"]::after { content: ""; position: absolute; inset: 4px; border-radius: 50%; background: currentColor; opacity: 0; }
  [part="button"]:hover::after { opacity: .08; }
  [part="button"]:active::after { opacity: .1; }
  [part="button"]:focus-visible { outline: 3px solid var(--md-sys-color-secondary); outline-offset: -4px; }
  .error [part="button"] { color: ${color(c.error)}; }
  [part="icon"] { display: block; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; }
  [part="support"].empty { display: none; }
`;
