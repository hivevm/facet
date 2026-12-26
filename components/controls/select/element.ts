/** Binding of the select: properties, events, form, keyboard, ARIA and the markup that carries them. A renderer adds the look. */
import { html, nothing, type PropertyDeclarations, type SVGTemplateResult } from 'lit';
import { SelectBehavior, type SelectConfig } from './behavior';
import { reveal } from '../../shared/reveal';
import { observeOptions, readOptions } from '../../shared/options';
import type { OptionListElement } from '../../pickers/option-list/element';
import { FieldElement } from '../../shared/control-element';
import { same } from '../../shared/facet-element';

/** Icons of the design, in a box of 24 × 24. expand: opens the list, collapse: closes it. */
export interface SelectIcons { expand: SVGTemplateResult; collapse: SVGTemplateResult }

/** Reads its options from <option> and <optgroup> children. With multiple, <option selected> are selected at first. */
/** Start of the ids of the options. */
const OPTION = 'option-';

/** The options are shown by the option list (pickers/option-list) of the same design, in the light DOM of the list in the shadow root of the select. */
export abstract class SelectElement extends FieldElement {
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    value: {},
    values: { attribute: false },
    multiple: { type: Boolean, reflect: true },
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
  /** Value of the selected option, with multiple the first one. Setting it selects only this option. */
  declare value: string;
  /** Values of all selected options, in their order. */
  declare values: string[];
  /** Several options can be selected. Every one is an entry of its own in the form. */
  declare multiple: boolean;

  /** Icons of the design, see SelectIcons. */
  protected abstract readonly icons: SelectIcons;

  protected behavior = new SelectBehavior((reaction) => {
    const { value, values } = this.behavior.state;
    this.value = value;
    if (!same(this.values, values)) this.values = [...values];
    this.requestUpdate();
    this.emit(reaction);
  });
  private observer?: MutationObserver;
  private started = false;

  constructor(variant: SelectElement['variant']) {
    super();
    this.variant = variant;
    this.value = '';
    this.values = [];
    this.multiple = false;
  }

  connectedCallback() {
    super.connectedCallback();
    const read = () => { this.push(); this.behavior.configure({ options: readOptions(this) }); };
    this.observer = observeOptions(this, read);
    // As with a native select, <option selected> is the initial value of a multiple select, unless the application set one.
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

  /** Properties to behavior. A changed value selects only this option, otherwise values counts. */
  private push() {
    const s = this.behavior.state;
    const config: Partial<SelectConfig> = { multiple: this.multiple, required: this.required, disabled: this.disabled, customError: this.error };
    const changed = (Object.keys(config) as (keyof SelectConfig)[]).some((key) => s[key] !== config[key]);
    if (this.value !== s.value) config.value = this.value;
    else if (!same(this.values, s.values)) config.values = this.values;
    else if (!changed) return;
    this.behavior.configure(config);
  }

  willUpdate() { this.push(); }

  updated() {
    this.submit(this.multiple ? this.values : this.value);
    this.validate(this.disabled ? '' : this.texts.problem(this.behavior.problem), this.find('control'));

    const { open, active } = this.behavior.state;
    const list = this.find('menu');
    if (this.isConnected && open !== list.matches(':popover-open')) list.togglePopover(open);
    // After the list, which shows the options.
    if (open) this.find<OptionListElement>('list').updateComplete.then(() => reveal(list, this.renderRoot.querySelector<HTMLElement>(`#${OPTION}${active}`)));
  }

  formResetCallback() { this.behavior.reset(this.defaults()); }

  private find<T extends HTMLElement = HTMLElement>(name: string) { return this.renderRoot.querySelector<T>(`[part="${name}"]`)!; }

  /** What the field shows: the labels of the selected options. */
  protected get text(): string {
    const { options, values } = this.behavior.state;
    return values.map((v) => options.find((o) => o.value === v)?.label).filter(Boolean).join(', ');
  }

  render() {
    const { error, open, active, options, values } = this.behavior.state, query = '';
    const message = this.texts.problem(error) || this.supporting;
    const { text } = this;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${text ? 'populated' : ''}" @click=${() => this.act(() => this.behavior.toggle())}>
        <div part="control" class="control" role="combobox" tabindex=${this.disabled ? -1 : 0}
          aria-haspopup="listbox" aria-controls="listbox" aria-expanded=${open} aria-activedescendant=${open ? `option-${active}` : nothing}
          aria-labelledby="label" aria-describedby="support" aria-required=${this.required} aria-invalid=${!!error} aria-disabled=${this.disabled}
          @keydown=${this.onKey} @blur=${() => this.behavior.commit()}><span>${text}</span></div>
        <span part="label" id="label">${this.label}${this.required ? ' *' : ''}</span>
        <svg part="icon" viewBox="0 0 24 24" aria-hidden="true">${open ? this.icons.collapse : this.icons.expand}</svg>
      </div>
      <div part="menu" id="menu" popover="manual" @mousedown=${(e: Event) => e.preventDefault()} @click=${this.onPick}>
        <h5-option-list part="list" id="listbox" controlled prefix="option-" aria-labelledby="label" .options=${options} .values=${values}
          ?multiple=${this.multiple} .query=${query} .active=${active} ?disabled=${this.disabled}></h5-option-list>
      </div>
      <div part="support" id="support" class="${error ? 'error' : ''} ${message || this.required ? '' : 'empty'}" aria-live="polite">${message}</div>`;
  }


  /** A press on an option. The list only shows the options, see OptionListElement. */
  private onPick(e: Event) {
    const option = (e.target as Element).closest('[role="option"]');
    if (option) this.act(() => this.behavior.select(Number(option.id.slice(OPTION.length))));
  }

  /** Runs an action with the current properties, even if they were set just before. */
  private act(action: () => void) {
    this.push();
    action();
  }

  private onKey(e: KeyboardEvent) {
    if (e.isComposing) return;
    this.push();
    const b = this.behavior;
    const { open, multiple } = b.state;
    const keys: Record<string, () => void> = {
      Home: () => { b.open(); b.move(-Infinity); },
      End: () => { b.open(); b.move(Infinity); },
      ...(open ? {
        ArrowDown: () => b.move(1), ArrowUp: () => (e.altKey ? (multiple ? b.close() : b.select()) : b.move(-1)),
        PageDown: () => b.move(10), PageUp: () => b.move(-10),
        // With multiple, Tab only closes: the selection is what was chosen with Enter or Space.
        Enter: () => b.select(), ' ': () => b.select(), Tab: () => (multiple ? b.close() : b.select()), Escape: () => b.close(),
      } : { ArrowDown: () => b.open(), ArrowUp: () => b.open(), Enter: () => b.open(), ' ': () => b.open() }),
    };
    const typed = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key !== ' ' || b.searching());
    const action = typed ? () => b.search(e.key) : Object.hasOwn(keys, e.key) ? keys[e.key] : undefined;
    if (!action) return;
    action();
    if (e.key === 'Tab') return; // The focus moves on.
    e.preventDefault();
    e.stopPropagation();
  }
}
