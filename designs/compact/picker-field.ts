import { css } from 'lit';
import { color } from './css';

/**
 * Compact look of a field with a picker, in addition to field.ts and its compactSideStyles: the
 * anchor of the picker, and the hint of the format.
 */
export const compactPickerFieldStyles = (c: { supporting: string }) => css`
  [part="field"] { anchor-name: --field; }
  [part="input"]::placeholder { color: ${color(c.supporting)}; opacity: 1; }
`;
