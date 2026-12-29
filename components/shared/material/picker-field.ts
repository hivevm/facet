import { css } from 'lit';
import { color } from './css';

/**
 * Material look of a field with a picker, in addition to field.ts and its sideStyles: the anchor of
 * the picker, and the hint of the format, which shows in the empty input only with the focus, where
 * the label is not.
 */
export const pickerFieldStyles = (c: { label: string }) => css`
  [part="field"] { anchor-name: --field; }
  [part="input"]::placeholder { color: ${color(c.label)}; opacity: 0; }
  [part="input"]:focus::placeholder { opacity: 1; }
  [part="support"].empty { display: none; }
`;
