/**
 * Common binding of select and option field, a choice of options (group C of
 * CMP-fields-on-one-base): value and values, the options from <option> and <optgroup> children,
 * form value and validity, reset, and the menu with the option list. Each one writes its field
 * itself.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import type { ListState } from './list';
import type { Problem } from './problem';
import { reveal } from './reveal';
import { observeOptions, readOptions } from './options';
import { optionList } from './pickers/option-list/view';
import { FieldElement } from './control-element';
import { same, TEXT } from './facet-element';

export type Reaction = 'input' | 'change';

/** What both behaviors have. */
export interface OptionsState extends ListState {
  value: string;
  values: string[];
  multiple: boolean;
  required: boolean;
  customError: string;
  error: Problem | null;
}
export type OptionsConfig = Pick<OptionsState, 'options' | 'value' | 'values' | 'multiple' | 'required' | 'disabled' | 'customError'>;

/** What the element needs of the behavior of select and option field. */
export interface OptionsBehavior {
  state: OptionsState;
  readonly problem: Problem | null;
  configure(patch: Partial<OptionsConfig>): void;
  reset(values: string[]): void;
  close(): void;
  toggle(): void;
  isSelected(index: number): boolean;
  select(index?: number): void;
}

export abstract class OptionsFieldElement extends FieldElement {
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    value: TEXT,
    values: { attribute: false },
    multiple: { type: Boolean, reflect: true },
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
  /**
   * Value of the chosen option, with multiple the first one. Setting it chooses only this value.
   */
  declare value: string;
  /** Values of all chosen options. */
  declare values: string[];
  /** Several values can be chosen. Every one is an entry of its own in the form. */
  declare multiple: boolean;

  protected abstract behavior: OptionsBehavior;
  private observer?: MutationObserver;
  private started = false;

  /** The variant headless; a design gives its own (DSGN-designs-share-one-interface §3). */
  protected static readonly defaults = { variant: 'outlined' };

  constructor() {
    super();
    this.value = '';
    this.values = [];
    this.multiple = false;
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    const { value, values } = this.behavior.state;
    this.value = value;
    if (!same(this.values, values)) this.values = [...values];
    this.requestUpdate();
    this.emit(reaction);
  }

  connectedCallback() {
    super.connectedCallback();
    const read = () => { this.push(); this.behavior.configure({ options: readOptions(this) }); };
    this.observer = observeOptions(this, read);
    // As with a native select, <option selected> is the initial value with multiple, unless the
    // application set one.
    if (!this.started && this.multiple && !this.value && !this.values.length) this.values = this.defaults();
    this.started = true;
    read();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer?.disconnect();
    this.behavior.close();
  }

  /** Initial values: the attribute value, with multiple also <option selected>. */
  private defaults(): string[] {
    const value = this.getAttribute('value');
    if (value || !this.multiple) return value ? [value] : [];
    return [...this.querySelectorAll('option')].filter((o) => o.defaultSelected).map((o) => o.value);
  }

  /** Properties that the behavior needs, besides value and values. A field adds its own. */
  protected config(): Partial<OptionsConfig> {
    return { multiple: this.multiple, required: this.required, disabled: this.disabled, customError: this.error };
  }

  /** Properties to behavior. A changed value chooses only this value, otherwise values counts. */
  protected push() {
    const s = this.behavior.state as unknown as Record<string, unknown>, config = this.config();
    const changed = Object.entries(config).some(([key, value]) => s[key] !== value);
    if (this.value !== this.behavior.state.value) config.value = this.value;
    else if (!same(this.values, this.behavior.state.values)) config.values = this.values;
    else if (!changed) return;
    this.behavior.configure(config);
  }

  /** Runs an action with the current properties, even if they were set just before. */
  protected act(action: () => void) {
    this.push();
    action();
  }

  willUpdate() { this.push(); }

  protected formState() {
    this.submit(this.multiple ? this.values : this.value);
    this.validate(this.disabled ? '' : this.texts.problem(this.behavior.problem), this.control);
  }

  updated() {
    super.updated();

    const { open, active } = this.behavior.state;
    const list = this.find('menu');
    if (this.isConnected && open !== list.matches(':popover-open')) list.togglePopover(open);
    if (open) reveal(list, this.renderRoot.querySelector<HTMLElement>(`#option-${active}`));
  }

  formResetCallback() { this.behavior.reset(this.defaults()); }

  /** The element with the focus, at which the browser shows a problem. */
  protected abstract get control(): HTMLElement;

  protected find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part="${name}"]`)!; }

  /** The menu with the options. visible: the indexes of the options that are shown. */
  protected menu(visible: number[]) {
    const { options, active } = this.behavior.state;
    return html`<div part="menu" id="menu" role="listbox" aria-labelledby=${this.label ? 'label' : nothing} aria-multiselectable=${this.multiple ? 'true' : nothing} popover="manual"
      @mousedown=${(e: Event) => e.preventDefault()}>
      ${optionList({ options, visible, active, isSelected: (i) => this.behavior.isSelected(i), select: (i) => this.act(() => this.behavior.select(i)) })}
    </div>`;
  }
}
