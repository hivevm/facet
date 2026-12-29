import { css, html, nothing, type TemplateResult } from 'lit';
import { px } from '../../components/shared/css';
import { color } from './css';
import type { Messages } from '../../components/shared/messages';
import './plugin';

interface DialogSize { dialogRadius: number }
interface DialogColors { container: string }

/** Material look of the dialog in date field and time field. Expects the part panel. */
export const pickerDialogStyles = (d: DialogSize, c: DialogColors) => css`
  [part="panel"] {
    box-sizing: border-box; padding: 0; border: 0; overflow: auto; background: ${color(c.container)}; color: var(--md-sys-color-on-surface);
    box-shadow: 0 1px 3px rgb(0 0 0 / .3), 0 4px 8px 3px rgb(0 0 0 / .15); font-weight: 400; text-align: start;
  }
  [part="panel"].modal { position-area: none; position-try-fallbacks: none; inset: 0; margin: auto; justify-self: auto; max-width: calc(100vw - 16px); max-height: calc(100dvh - 16px); }
  [part="panel"].modal { border-radius: ${px(d.dialogRadius)}; }
  [part="panel"].modal::backdrop { background: rgb(0 0 0 / .32); }
  [part="panel"] button { position: relative; box-sizing: border-box; margin: 0; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
  /* State layer */
  [part="panel"] button::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: currentColor; opacity: 0; }
  [part="panel"] button:not(:disabled, [aria-disabled="true"]):hover::after { opacity: .08; }
  [part="panel"] button:not(:disabled, [aria-disabled="true"]):active::after { opacity: .1; }
  [part="panel"] :is(button, [part="dial"]):focus-visible { z-index: 1; outline: 3px solid var(--md-sys-color-secondary); outline-offset: 1px; }
  [part="panel"] button:is(:disabled, [aria-disabled="true"]) { cursor: default; opacity: .38; }
  [part="actions"] { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
  .name { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  @media (forced-colors: active) { [part="panel"] { border: 1px solid CanvasText; } }
`;

/** Cancel and OK. extra: stands in front of them. */
export const pickerActions = (m: Pick<Messages, 'cancel' | 'ok'>, cancel: () => void, confirm: () => void, canConfirm: boolean, extra: TemplateResult | typeof nothing = nothing) => html`
  <div part="actions">${extra}
    <h5-button variant="text" size="s" @click=${cancel}>${m.cancel}</h5-button>
    <h5-button variant="text" size="s" ?disabled=${!canConfirm} @click=${confirm}>${m.ok}</h5-button></div>`;
