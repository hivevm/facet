/**
 * What every picker that confirms ends with: Cancel and OK (ARCH-framework-and-designs §8). The
 * framework renders them, a design chooses only the look of the two buttons, by the option
 * `buttons` of its entry. And the icons of a picker, which headless fall back to a glyph.
 */
import { html, nothing, svg, type TemplateResult } from 'lit';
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

/**
 * The icon of a design, or without one a glyph in its place, in a box of 24 × 24: a picker has no
 * text of its own on these buttons. The svg around it is hidden from screen readers.
 */
export const iconOr = (icon: unknown, glyph: string) => (icon === nothing || icon === undefined
  ? svg`<text x="12" y="17" text-anchor="middle" font-size="16" fill="currentColor">${glyph}</text>` : icon);
