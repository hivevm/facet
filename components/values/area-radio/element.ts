/**
 * Binding of the radio area: adds label, required and errors to the common part with the segmented
 * button. The entry of the installed design draws it; without one, it renders headless.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { AreaRadioBehavior, type AreaRadioState } from './behavior';
import { ChoiceFieldElement } from '../../shared/choice-field';
import { Texts } from '../../shared/texts';
import type { AriaTarget } from '../../shared/aria';
import { areaRadioHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

/**
 * Reads its radio buttons from <option> children. They are in an area like the field of the other
 * areas.
 */
export abstract class AreaRadioElement extends ChoiceFieldElement<AreaRadioState> {
  protected static readonly component = 'area-radio';
  declare protected readonly designIcon: DesignIcon<'area-radio'>;
  /** Without a design: the headless radio area. An entry of the installed design replaces it. */
  static styles = areaRadioHeadless;
  /** The variant headless; a design gives its own (DSGN-designs-share-one-interface §3). */
  protected static readonly defaults = { variant: 'outlined' };
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    supporting: {},
    error: {},
    required: { type: Boolean },
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
  declare supporting: string;
  /** Own error message. Shown immediately, makes the group invalid until it is cleared. */
  declare error: string;
  declare required: boolean;

  protected behavior = new AreaRadioBehavior((reaction) => this.react(reaction));
  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);

  constructor() {
    super();
    this.supporting = '';
    this.error = '';
    this.required = false;
    // Only fires here when the focus leaves the whole group.
    this.addEventListener('focusout', () => this.behavior.commit());
  }

  /**
   * The circle of a radio button: the state layer and the dot; a design hides what it does not
   * draw. Its button has the attribute aria-checked.
   */
  protected circle() { return html`<span part="container"><span part="state"></span><span part="dot"></span></span>`; }

  protected config() { return { ...super.config(), required: this.required, customError: this.error }; }

  protected formState() {
    super.formState();
    this.validate(this.disabled ? '' : this.texts.problem(this.behavior.problem), this.renderRoot.querySelector<HTMLElement>('[part="group"]'));
  }

  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('[part="group"]'), named: !!this.label }];
  }

  render() {
    const { selected, entry, state } = this.behavior;
    const text = this.texts.problem(state.error) || this.supporting;
    return html`
      <div part="group" class=${state.error ? 'error' : ''} role="radiogroup" aria-labelledby=${this.label ? 'label' : nothing} aria-describedby="support"
        aria-required=${this.required} aria-invalid=${!!state.error} aria-disabled=${this.disabled}>
        <span part="label" id="label" @mousedown=${this.onLabel}>${this.label && this.required ? `${this.label} *` : this.label}</span>
        <div part="area">${state.options.map((option, i) => html`
          <button part="option" type="button" role="radio" aria-checked=${i === selected} tabindex=${i === entry ? 0 : -1}
            ?disabled=${this.disabled || option.disabled} @click=${() => this.choose(i)} @keydown=${(e: KeyboardEvent) => this.onKey(e, i)}>
            ${this.circle()}<span part="text">${option.label}</span>
          </button>`)}</div>
      </div>
      <div part="support" id="support" class="${state.error ? 'error' : ''} ${text ? '' : 'empty'}" aria-live="polite">${text}</div>`;
  }

  /**
   * A press on the label leads to the selected radio button, the browser would take the first one.
   */
  private onLabel(e: Event) {
    e.preventDefault();
    this.focus();
  }

  protected onKey(e: KeyboardEvent, index: number) {
    super.onKey(e, index);
    if (e.key !== 'Enter') return;
    e.preventDefault();
    this.internals.form?.requestSubmit();
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'area-radio': { defaults: 'variant' };
  }
}
