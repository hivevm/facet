/**
 * Common binding of segmented button, radio area and tabs: properties, events and keyboard. The
 * form is in choice-field.ts.
 */
import type { PropertyDeclarations } from 'lit';
import type { ChoiceBehavior, ChoiceState, Reaction } from './choice';
import { FacetElement, TEXT } from './facet-element';
import { observeOptions, readOptions } from './options';

/**
 * Reads its options from <option> children. Every option is a button with the role radio or tab.
 * Tabs organize content and are a container, segmented button and radio area are controls with the
 * form of choice-field.ts.
 */
export abstract class ChoiceElement<S extends ChoiceState = ChoiceState> extends FacetElement {
  static properties: PropertyDeclarations = {
    label: {},
    value: TEXT,
    disabled: { type: Boolean, reflect: true },
  };
  declare label: string;
  declare value: string;
  declare disabled: boolean;

  protected abstract behavior: ChoiceBehavior<S>;
  /** Which children are options. */
  protected readonly source: string = 'option';
  /** Steps of the keys that change the selection, see move(). */
  protected readonly steps: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  private observer?: MutationObserver;

  constructor() {
    super();
    this.label = '';
    this.value = '';
    this.disabled = false;
  }

  connectedCallback() {
    super.connectedCallback();
    const read = () => { this.push(); this.behavior.configure({ options: readOptions(this, this.source) } as Partial<S>); };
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
    const config: Partial<S> = this.config();
    // Options changed in this task, before the observer has reported them.
    const pending = !!this.observer?.takeRecords().length;
    if (pending) Object.assign(config, { options: readOptions(this, this.source) });
    if (pending || (Object.keys(config) as (keyof S)[]).some((key) => this.behavior.state[key] !== config[key])) this.behavior.configure(config);
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    this.value = this.behavior.state.value;
    this.requestUpdate();
    this.emit(reaction);
  }

  willUpdate() { this.push(); }

  /** To the option that Tab leads to, not simply to the first one. */
  focus(options?: FocusOptions) { this.renderRoot.querySelectorAll<HTMLElement>('[role="radio"], [role="tab"]')[this.behavior.entry]?.focus(options); }

  protected choose(index: number) {
    this.push();
    this.behavior.select(index);
  }

  protected onKey(e: KeyboardEvent, index: number) {
    if (!Object.hasOwn(this.steps, e.key)) return;
    e.preventDefault();
    this.push();
    this.behavior.move(this.steps[e.key]!, index);
    this.focus();
  }
}
