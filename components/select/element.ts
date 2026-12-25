/** Binding of the select: properties, events, form, keyboard, ARIA and the markup that carries them. A renderer adds the look. */
import { LitElement, html, nothing, type PropertyDeclarations, type SVGTemplateResult } from 'lit';
import { SelectBehavior, type SelectConfig } from './behavior';
import { reveal } from '../shared/reveal';
import { Texts } from '../shared/texts';
import { observeOptions, readOptions, type Option } from '../shared/options';

/** Icons of the design, in a box of 24 × 24. expand: opens the list, collapse: closes it. */
export interface SelectIcons { expand: SVGTemplateResult; collapse: SVGTemplateResult }

const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((v, i) => v === b[i]);

/** Reads its options from <option> and <optgroup> children. With multiple, <option selected> are selected at first. */
export abstract class SelectElement extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    label: {},
    supporting: {},
    error: {},
    value: {},
    values: { attribute: false },
    multiple: { type: Boolean, reflect: true },
    required: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
  declare label: string;
  declare supporting: string;
  /** Own error message. Shown immediately, makes the select invalid until it is cleared. */
  declare error: string;
  /** Value of the selected option, with multiple the first one. Setting it selects only this option. */
  declare value: string;
  /** Values of all selected options, in their order. */
  declare values: string[];
  /** Several options can be selected. Every one is an entry of its own in the form. */
  declare multiple: boolean;
  declare required: boolean;
  declare disabled: boolean;

  /** Icons of the design, see SelectIcons. */
  protected abstract readonly icons: SelectIcons;

  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);
  private internals = this.attachInternals();
  protected behavior = new SelectBehavior((reaction) => {
    const { value, values } = this.behavior.state;
    this.value = value;
    if (!same(this.values, values)) this.values = [...values];
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  });
  private observer?: MutationObserver;
  private started = false;

  constructor(variant: SelectElement['variant']) {
    super();
    this.variant = variant;
    this.label = '';
    this.supporting = '';
    this.error = '';
    this.value = '';
    this.values = [];
    this.multiple = false;
    this.required = false;
    this.disabled = false;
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
    const problem = this.disabled ? '' : this.texts.problem(this.behavior.problem);
    const name = this.getAttribute('name') ?? '';
    if (this.multiple) {
      const data = new FormData();
      for (const value of this.values) data.append(name, value);
      this.internals.setFormValue(name && this.values.length ? data : null);
    } else this.internals.setFormValue(this.value);
    this.internals.setValidity(problem ? { customError: true } : {}, problem, this.find('control'));

    const { open, active } = this.behavior.state;
    const list = this.find('menu');
    if (this.isConnected && open !== list.matches(':popover-open')) list.togglePopover(open);
    if (open) reveal(list, this.renderRoot.querySelector<HTMLElement>(`#option-${active}`));
  }

  formResetCallback() { this.behavior.reset(this.defaults()); }

  private find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part="${name}"]`)!; }

  /** What the field shows: the labels of the selected options. */
  protected get text(): string {
    const { options, values } = this.behavior.state;
    return values.map((v) => options.find((o) => o.value === v)?.label).filter(Boolean).join(', ');
  }

  render() {
    const { error, open, active, options } = this.behavior.state;
    const message = this.texts.problem(error) || this.supporting;
    const { text } = this;
    const groups = options.map((o) => o.group).filter((g, i, all) => i === 0 || g !== all[i - 1]);
    let index = 0;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${text ? 'populated' : ''}" @click=${() => this.act(() => this.behavior.toggle())}>
        <div part="control" class="control" role="combobox" tabindex=${this.disabled ? -1 : 0}
          aria-haspopup="listbox" aria-controls="menu" aria-expanded=${open} aria-activedescendant=${open ? `option-${active}` : nothing}
          aria-labelledby="label" aria-describedby="support" aria-required=${this.required} aria-invalid=${!!error} aria-disabled=${this.disabled}
          @keydown=${this.onKey} @blur=${() => this.behavior.commit()}><span>${text}</span></div>
        <span part="label" id="label">${this.label}${this.required ? ' *' : ''}</span>
        <svg part="icon" viewBox="0 0 24 24" aria-hidden="true">${open ? this.icons.collapse : this.icons.expand}</svg>
      </div>
      <div part="menu" id="menu" role="listbox" aria-labelledby="label" aria-multiselectable=${this.multiple ? 'true' : nothing} popover="manual"
        @mousedown=${(e: Event) => e.preventDefault()}>
        ${groups.map((group) => {
          const items = [];
          while (index < options.length && options[index]!.group === group) items.push(this.item(options[index]!, index++));
          return group ? html`<div role="group" aria-label=${group}><div part="group" aria-hidden="true">${group}</div>${items}</div>` : items;
        })}
      </div>
      <div part="support" id="support" class="${error ? 'error' : ''} ${message || this.required ? '' : 'empty'}" aria-live="polite">${message}</div>`;
  }

  private item(option: Option, index: number) {
    return html`<div part="option" id="option-${index}" role="option" class=${index === this.behavior.state.active ? 'active' : ''}
      aria-selected=${this.behavior.isSelected(index)} aria-disabled=${option.disabled}
      @click=${() => this.act(() => this.behavior.select(index))}>${option.label}</div>`;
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
