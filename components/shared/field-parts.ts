/**
 * The parts beside the input that every field has (CMP-fields-share-anatomy): before it an optional
 * icon, slot leading-icon; after it the clear button, when the field has a value and is not
 * required, and the button of a picker. The looks: sideStyles in designs/<design>/field.ts;
 * headless, fieldHeadless in shared/css.ts.
 */
import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { TooltipView } from '../widgets/tooltip/view';

/** Whether the host has an icon in the slot leading-icon. */
export const hasLeading = (host: Element) => !!host.querySelector(':scope > [slot="leading-icon"]');

/** The optional icon before the input. update: after the content of the slot changed. */
export const leading = (host: Element, update: () => void) =>
  html`<span part="leading" ?hidden=${!hasLeading(host)}><slot name="leading-icon" @slotchange=${update}></slot></span>`;

/**
 * The clear button. A press does not take the focus from the input, so that it is not completed in
 * between.
 */
export const clearButton = (label: string, icon: unknown, clear: () => void) =>
  html`<button part="clear" type="button" aria-label=${label} data-tooltip=${label} @mousedown=${(e: Event) => e.preventDefault()} @click=${clear}><svg
    part="clear-icon" viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></button>`;

/**
 * The buttons after the input, in their order: clear, then the picker. Each one is kept by its
 * template, so that the button of the picker stays the same element when the clear button appears
 * or goes, and keeps the focus. A button with an icon alone carries its name in data-tooltip, and
 * tooltip shows it (ARCH-views-render-into-host).
 */
export const trailing = (buttons: TemplateResult[], tooltip: TooltipView) =>
  (buttons.length ? html`<span class="trailing">${repeat(buttons, (button) => button.strings, (button) => button)}</span>${tooltip.render()}` : nothing);

/**
 * Classes of the field for its sides, and the number of buttons, which the label leaves room for.
 */
export const sides = (host: Element, buttons: number) => ({
  classes: `${hasLeading(host) ? 'with-leading' : ''} ${buttons ? 'with-trailing' : ''}`,
  style: `--buttons: ${buttons}`,
});
