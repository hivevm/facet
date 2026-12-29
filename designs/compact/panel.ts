import { css, html, nothing, type TemplateResult } from 'lit';
import type { Messages } from '../../components/shared/messages';
import './plugin';
import { dropdown, px } from '../../components/shared/css';
import { color } from './css';

/**
 * Compact look of the panel beside a field in which a picker opens (calendar, date range, time
 * picker). Expects the part panel. Sizes and colors: from the specification of the picker.
 */
export const compactPanelStyles = (radius: number, c: { container: string; outline: string }) => css`
  [part="panel"] {
    ${dropdown} padding: 0; border-radius: ${px(radius)}; max-height: calc(100dvh - 16px);
    /* Where there is no room below or above: in the middle of the window. */
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --middle;
    background: ${color(c.container)}; box-shadow: inset 0 0 0 1px ${color(c.outline)}, 0 4px 16px rgb(0 0 0 / .16);
  }
  @position-try --middle { position-area: none; inset: 8px; align-self: center; justify-self: center; margin: 0; }
  @media (forced-colors: active) { [part="panel"] { border: 1px solid CanvasText; } }
`;

/** Cancel and OK of a picker that confirms. extra: stands in front of them. */
export const compactPickerActions = (m: Pick<Messages, 'cancel' | 'ok'>, cancel: () => void, confirm: () => void, canConfirm: boolean, extra: TemplateResult | typeof nothing = nothing) => html`
  <div part="actions">${extra}
    <h5-button variant="outlined" @click=${cancel}>${m.cancel}</h5-button>
    <h5-button variant="filled" ?disabled=${!canConfirm} @click=${confirm}>${m.ok}</h5-button></div>`;
