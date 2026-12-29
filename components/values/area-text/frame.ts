import { css } from 'lit';
import { px } from '../../shared/css';

/**
 * Turns the frame of a text field into one that grows with the text. The padding above and below is
 * up to the design.
 */
export const areaTextFrame = (d: { padding: number; lineHeight: number }) => css`
  [part="field"] { height: auto; cursor: text; }
  .control {
    display: block; height: auto; margin: 0; padding: 0 ${px(d.padding)}; border-radius: 0; resize: none; overflow-y: auto;
    /* Where it is not supported, the attribute rows decides. */
    field-sizing: content; min-height: calc(var(--rows) * ${px(d.lineHeight)}); max-height: calc(max(var(--rows), var(--max-rows)) * ${px(d.lineHeight)});
  }
  .below { display: flex; }
  [part="support"] { flex: 1; min-width: 0; }
`;
