import { css } from 'lit';
import { optionFieldHeadless } from '../field-option/frame';

/**
 * The chip area without a design (ARCH-framework-and-designs §5): the chips of the framework on the
 * line above the input, the rest as the option field.
 */
export const areaChipHeadless = [optionFieldHeadless, css`
  [part="chip"] { max-width: 100%; }
`];
