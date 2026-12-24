/** Common binding of segmented button and radio group: properties, events, form and keyboard. */
import { LitElement, type PropertyDeclarations } from 'lit';
import type { ChoiceBehavior, ChoiceState, Reaction } from './choice';
import { observeOptions, readOptions } from './options';

/** Reads its options from <option> children. Every option is a button with the role radio. */
export abstract class ChoiceElement<S extends ChoiceState = ChoiceState> extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    label: {},
    value: {},
    disabled: { type: Boolean, reflect: true },
  };
  declare label: string;
  declare value: string;
  declare disabled: boolean;

  protected internals = this.attachInternals();
  protected abstract behavior: ChoiceBehavior<S>;
  private observer?: MutationObserver;

  constructor() {
    super();
    this.label = '';
    this.value = '';
    this.disabled = false;
  }

  connectedCallback() {
    super.connectedCallback();
    const read = () => { this.push(); this.behavior.configure({ options: readOptions(this) } as Partial<S>); };
    this.observer = observeOptions(this, read);
    read();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer?.disconnect();
  }

  /** Properties that the behavior needs. */
  protected config(): Partial<S> { return { value: this.value, disabled: this.disabled } as Partial<S>; }

  /** Properties to behavior. */
  private push() {
    const config = this.config();
    if ((Object.keys(config) as (keyof S)[]).some((key) => this.behavior.state[key] !== config[key])) this.behavior.configure(config);
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    this.value = this.behavior.state.value;
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  }

  willUpdate() { this.push(); }
  updated() { this.internals.setFormValue(this.value); }
  formResetCallback() { this.behavior.reset(this.getAttribute('value') ?? ''); }

  /** To the option that Tab leads to, not simply to the first one. */
  focus(options?: FocusOptions) { this.renderRoot.querySelectorAll<HTMLElement>('[role="radio"]')[this.behavior.entry]?.focus(options); }

  protected choose(index: number) {
    this.push();
    this.behavior.select(index);
  }

  protected onKey(e: KeyboardEvent, index: number) {
    const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, 1 | -1>)[e.key];
    if (!step) return;
    e.preventDefault();
    this.push();
    this.behavior.move(step, index);
    this.focus();
  }
}
