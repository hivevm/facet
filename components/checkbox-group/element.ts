/** Binding of the checkbox group: properties, events, form, keyboard, ARIA and the markup that carries them. A renderer adds the look. */
import { LitElement, html, type PropertyDeclarations, type TemplateResult } from 'lit';
import { CheckboxGroupBehavior, type CheckboxGroupConfig, type Reaction } from './behavior';
import { observeOptions, readOptions } from '../shared/options';
import { Texts } from '../shared/texts';

const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((v, i) => v === b[i]);

/** Several choices out of a few options, all visible. Reads its checkboxes from <option> children, <option selected> are checked at first. */
export abstract class CheckboxGroupElement extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    name: { reflect: true },
    label: {},
    supporting: {},
    error: {},
    value: { attribute: false },
    required: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
  };
  /** Name of the values in the form. Every checked option is an entry of its own, as with checkboxes of the same name. */
  declare name: string;
  declare label: string;
  declare supporting: string;
  /** Own error message. Shown immediately, makes the group invalid until it is cleared. */
  declare error: string;
  /** Values of the checked options. */
  declare value: string[];
  /** At least one option has to be checked. */
  declare required: boolean;
  declare disabled: boolean;

  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);
  protected internals = this.attachInternals();
  protected behavior = new CheckboxGroupBehavior((reaction) => this.react(reaction));
  private observer?: MutationObserver;
  private started = false;

  constructor() {
    super();
    this.name = '';
    this.label = '';
    this.supporting = '';
    this.error = '';
    this.value = [];
    this.required = false;
    this.disabled = false;
    // Only fires here when the focus leaves the whole group.
    this.addEventListener('focusout', () => this.behavior.commit());
  }

  /** The box of a checkbox, with its check mark. Its button has the attribute aria-checked. */
  protected abstract box(): TemplateResult;

  connectedCallback() {
    super.connectedCallback();
    const read = () => { this.push(); this.behavior.configure({ options: readOptions(this) }); };
    this.observer = observeOptions(this, read);
    // As with a native select, <option selected> is the initial value, unless the application set one.
    if (!this.started && !this.value.length) this.value = this.defaults();
    this.started = true;
    read();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer?.disconnect();
  }

  private defaults() { return [...this.querySelectorAll('option')].filter((o) => o.defaultSelected).map((o) => o.value); }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    if (!same(this.value, this.behavior.state.value)) this.value = [...this.behavior.state.value];
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  }

  /** Properties to behavior. */
  private push() {
    const s = this.behavior.state;
    const config: Partial<CheckboxGroupConfig> = { required: this.required, disabled: this.disabled, customError: this.error };
    const changed = (Object.keys(config) as (keyof CheckboxGroupConfig)[]).some((key) => s[key] !== config[key]);
    if (changed || !same(s.value, this.value)) this.behavior.configure({ ...config, value: this.value });
  }

  willUpdate() { this.push(); }

  updated() {
    const data = new FormData();
    for (const value of this.value) data.append(this.name, value);
    this.internals.setFormValue(this.name && this.value.length ? data : null);
    const problem = this.disabled ? '' : this.texts.problem(this.behavior.problem);
    this.internals.setValidity(problem ? { customError: true } : {}, problem, this.renderRoot.querySelector<HTMLElement>('[part="option"]') ?? undefined);
  }

  formResetCallback() { this.behavior.reset(this.defaults()); }

  render() {
    const { state } = this.behavior;
    const text = this.texts.problem(state.error) || this.supporting;
    return html`
      <div part="group" class=${state.error ? 'error' : ''} role="group" aria-labelledby="label" aria-describedby="support">
        <span part="label" id="label" @mousedown=${this.onLabel}>${this.label}${this.required ? ' *' : ''}</span>
        ${state.options.map((option, i) => html`
          <button part="option" type="button" role="checkbox" aria-checked=${this.behavior.checked(i)} aria-invalid=${!!state.error}
            ?disabled=${this.disabled || option.disabled} @click=${() => this.toggle(i)} @keydown=${this.onKey}>
            ${this.box()}<span part="text">${option.label}</span>
          </button>`)}
      </div>
      <div part="support" id="support" class="${state.error ? 'error' : ''} ${text ? '' : 'empty'}" aria-live="polite">${text}</div>`;
  }

  private toggle(index: number) {
    this.push();
    this.behavior.toggle(index);
  }

  /** A press on the label leads to the first checkbox, without selecting the text. */
  private onLabel(e: Event) {
    e.preventDefault();
    this.focus();
  }

  /** Space toggles, as with every button. Enter submits the form instead. */
  private onKey(e: KeyboardEvent) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    this.internals.form?.requestSubmit();
  }
}
