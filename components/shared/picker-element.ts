/** Common binding of date field and time field: properties, events, form, the input with its button, opening and closing. */
import { LitElement, html, nothing, type PropertyDeclarations, type TemplateResult } from 'lit';
import type { PickerBehavior, PickerConfig, PickerState, Reaction } from './picker';

export abstract class PickerElement<S extends PickerState = PickerState> extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    label: {},
    supporting: {},
    error: {},
    value: {},
    min: {},
    max: {},
    locale: {},
    required: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
  };
  declare variant: string;
  declare label: string;
  declare supporting: string;
  /** Own error message. Shown immediately, makes the field invalid until it is cleared. */
  declare error: string;
  /** In the format of ISO 8601, regardless of what the field shows. */
  declare value: string;
  declare min: string;
  declare max: string;
  /** Decides how values are written. Without it: the language of the page. */
  declare locale: string;
  declare required: boolean;
  declare disabled: boolean;

  protected internals = this.attachInternals();
  protected abstract behavior: PickerBehavior<S>;

  constructor(variant: string) {
    super();
    this.variant = variant;
    this.label = '';
    this.supporting = '';
    this.error = '';
    this.value = '';
    this.min = '';
    this.max = '';
    this.locale = '';
    this.required = false;
    this.disabled = false;
    // Only fires here when the focus leaves the whole component.
    this.addEventListener('focusout', () => { this.behavior.close(); this.behavior.commit(); });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.behavior.close();
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    this.value = this.behavior.state.value;
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  }

  /** Properties that the behavior needs. */
  protected config(): Partial<S> {
    const { value, min, max, required, disabled } = this;
    const locale = this.locale || this.closest<HTMLElement>('[lang]')?.lang || navigator.language;
    return { value, min, max, required, disabled, locale, customError: this.error } satisfies PickerConfig as Partial<S>;
  }

  willUpdate() {
    const config = this.config();
    if ((Object.keys(config) as (keyof S)[]).some((key) => this.behavior.state[key] !== config[key])) this.behavior.configure(config);
  }

  updated() {
    const problem = this.disabled ? '' : this.behavior.problem;
    this.internals.setFormValue(this.value);
    this.internals.setValidity(problem ? { customError: true } : {}, problem, this.find('input'));
    const { open } = this.behavior.state, popup = this.renderRoot.querySelector<HTMLElement>('[popover]')!;
    if (this.isConnected && open !== popup.matches(':popover-open')) popup.togglePopover(open);
  }

  formResetCallback() { this.behavior.reset(this.getAttribute('value') ?? ''); }

  protected find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part~="${name}"]`)!; }

  /** What opens, with the attribute popover. */
  protected abstract popup(): TemplateResult;
  /** Path of the icon on the button, and what the button does. */
  protected abstract readonly icon: string;
  protected abstract readonly action: string;
  /** Further attributes of input and button: kind of the popup, and the option the keyboard is on. */
  protected abstract readonly kind: 'dialog' | 'listbox';
  protected active(): string | undefined { return undefined; }

  render() {
    const { error, text, open } = this.behavior.state, combo = this.kind === 'listbox';
    return html`
      <div part="field" class="${error ? 'error' : ''} ${text ? 'populated' : ''}">
        <input part="input" id="input" class="control" .value=${text} ?disabled=${this.disabled} autocomplete="off" spellcheck="false"
          placeholder=${this.behavior.hint} ?required=${this.required} aria-invalid=${!!error} aria-describedby="support"
          role=${combo ? 'combobox' : nothing} aria-haspopup=${combo ? 'listbox' : nothing} aria-expanded=${combo ? open : nothing}
          aria-controls=${combo ? 'popup' : nothing} aria-activedescendant=${this.active() ?? nothing}
          @input=${(e: Event) => { e.stopPropagation(); this.behavior.input((e.target as HTMLInputElement).value); }}
          @change=${(e: Event) => { e.stopPropagation(); this.behavior.commit(); }}
          @keydown=${this.onKey}>
        <label part="label" for="input">${this.label}${this.required ? ' *' : ''}</label>
        <button part="button" type="button" aria-label=${this.action} tabindex=${combo ? -1 : 0}
          aria-haspopup=${this.kind} aria-expanded=${open} aria-controls="popup"
          ?disabled=${this.disabled} @mousedown=${(e: Event) => { if (combo) e.preventDefault(); }} @click=${this.onButton} @keydown=${this.onEscape}>
          <svg part="icon" viewBox="0 0 24 24" aria-hidden="true"><path d=${this.icon}></path></svg></button>
      </div>
      ${this.popup()}
      <div part="support" id="support" class="${error ? 'error' : ''} ${error || this.supporting || this.required ? '' : 'empty'}" aria-live="polite">${error || this.supporting}</div>`;
  }

  protected onButton() { this.behavior.toggle(); }

  protected onKey(e: KeyboardEvent) {
    if (e.isComposing) return;
    this.onEscape(e);
    if (e.key === 'ArrowDown' && !this.behavior.state.open) {
      e.preventDefault();
      this.behavior.open();
    } else if (e.key === 'Enter') {
      this.behavior.commit();
      // The form checks and sends what the update passes on to it.
      this.updateComplete.then(() => this.internals.form?.requestSubmit());
    }
  }

  protected onEscape(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !this.behavior.state.open) return;
    // Not further: a dialog around the field stays open.
    e.preventDefault();
    e.stopPropagation();
    this.behavior.close();
  }
}
