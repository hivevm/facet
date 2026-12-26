/**
 * Common binding of every component, whatever its category: reports reactions as events and, for components in a form,
 * gives the form their value and validity. The categories add to it: control-element.ts for controls, view-element.ts for views.
 */
import { LitElement } from 'lit';

/** Whether two lists of values are equal, in the same order. */
export const same = <T>(a: readonly T[], b: readonly T[]) => a.length === b.length && a.every((v, i) => v === b[i]);

export abstract class FacetElement extends LitElement {
  /** Role and states for screen readers and, for components with formAssociated, the form. */
  protected internals = this.attachInternals();

  /** Reports a reaction of the behavior as an event that bubbles and leaves shadow roots, as those of native controls. Nothing without one. */
  protected emit(reaction?: string | null) {
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  }

  /**
   * Value of the component in its form, as with native controls under the attribute name. Several values are an entry each,
   * then nothing is sent without a name or without values.
   */
  protected submit(value: string | File | null | readonly (string | File)[]) {
    if (!Array.isArray(value)) {
      this.internals.setFormValue(value as string | File | null);
      return;
    }
    const name = this.getAttribute('name') ?? '', data = new FormData();
    for (const entry of value) data.append(name, entry);
    this.internals.setFormValue(name && value.length ? data : null);
  }

  /** Validity in the form: invalid with the text of a problem, valid without one. anchor: where the browser shows the text. */
  protected validate(problem: string, anchor?: HTMLElement | null, flags: ValidityStateFlags = { customError: true }) {
    this.internals.setValidity(problem ? flags : {}, problem, anchor ?? undefined);
  }
}
