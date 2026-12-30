/**
 * What every picker that confirms ends with: Cancel and OK (ARCH-framework-and-designs §8). The
 * framework renders them, a design chooses only the look of the two buttons, by the option
 * `buttons` of its entry.
 */
import { html, nothing, type TemplateResult } from 'lit';
import type { Messages } from '../messages';

/** The look of one button of a picker: the variant of h5-button. */
export interface PickerButton { variant: string }
/** The look of Cancel and OK. */
export interface PickerButtons { cancel: PickerButton; ok: PickerButton }

/** Without a design: Cancel outlined, OK filled. */
export const headlessPickerButtons: PickerButtons = { cancel: { variant: 'outlined' }, ok: { variant: 'filled' } };

/** Cancel and OK. extra: stands in front of them. */
export const pickerActions = (m: Pick<Messages, 'cancel' | 'ok'>, buttons: PickerButtons, cancel: () => void, confirm: () => void, canConfirm: boolean,
  extra: TemplateResult | typeof nothing = nothing) => html`
  <div part="actions">${extra}
    <h5-button variant=${buttons.cancel.variant} @click=${cancel}>${m.cancel}</h5-button>
    <h5-button variant=${buttons.ok.variant} ?disabled=${!canConfirm} @click=${confirm}>${m.ok}</h5-button></div>`;
