/** Binding of the list: properties, events, form, keyboard, ARIA and the markup that carries them. A renderer adds the look. */
import { LitElement, html, nothing, type PropertyDeclarations, type SVGTemplateResult } from 'lit';
import { ListBoxBehavior, type ListBoxConfig, type ListItem, type Reaction } from './behavior';
import { reveal } from '../shared/reveal';
import { Texts } from '../shared/texts';
import { readOptions } from '../shared/options';

/** Icons of the design, in a box of 24 × 24. check: marks a selected option. */
export interface ListIcons { check: SVGTemplateResult }

const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((v, i) => v === b[i]);

/**
 * A list of options that is always visible, to select one or, with multiple, several. Reads its options from <option> and <optgroup>
 * children, <option selected> are selected at first. The attribute data-supporting of an option is its second line.
 */
export abstract class ListElement extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    label: {},
    supporting: {},
    error: {},
    value: {},
    values: { attribute: false },
    multiple: { type: Boolean, reflect: true },
    required: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
  };
  /** Name of the list, shown above it. Without it, the list needs an aria-label. */
  declare label: string;
  declare supporting: string;
  /** Own error message. Shown immediately, makes the list invalid until it is cleared. */
  declare error: string;
  /** Value of the first selected option. Setting it selects this option only. */
  declare value: string;
  /** Values of all selected options. */
  declare values: string[];
  /** Several options can be selected. */
  declare multiple: boolean;
  /** At least one option has to be selected. */
  declare required: boolean;
  declare disabled: boolean;

  /** Icons of the design, see ListIcons. */
  protected abstract readonly icons: ListIcons;

  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);
  protected internals = this.attachInternals();
  protected behavior = new ListBoxBehavior((reaction) => this.react(reaction));
  private observer?: MutationObserver;
  private started = false;
  /** value as the behavior last gave it. A different one was set by the application. */
  private given = '';

  constructor() {
    super();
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
    const read = () => { this.push(); this.behavior.configure({ options: this.read() }); };
    this.observer = new MutationObserver(read);
    this.observer.observe(this, { childList: true, subtree: true, characterData: true, attributeFilter: ['value', 'label', 'disabled', 'data-supporting'] });
    // As with a native select, <option selected> is the initial value, unless the application set one.
    if (!this.started && !this.value && !this.values.length) this.values = this.defaults();
    this.started = true;
    read();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer?.disconnect();
  }

  private read(): ListItem[] {
    const elements = [...this.querySelectorAll('option')];
    return readOptions(this).map((o, i) => ({ ...o, supporting: elements[i]?.dataset.supporting ?? '' }));
  }

  private defaults() { return [...this.querySelectorAll('option')].filter((o) => o.defaultSelected).map((o) => o.value); }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    const { values } = this.behavior.state;
    if (!same(this.values, values)) this.values = [...values];
    this.value = this.given = this.behavior.value;
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  }

  /** Properties to behavior. A new value replaces the values. */
  private push() {
    if (this.value !== this.given) this.values = this.value ? [this.value] : [];
    const s = this.behavior.state;
    const config: Partial<ListBoxConfig> = { multiple: this.multiple, required: this.required, disabled: this.disabled, customError: this.error };
    const changed = (Object.keys(config) as (keyof ListBoxConfig)[]).some((key) => s[key] !== config[key]);
    if (changed || !same(s.values, this.values)) this.behavior.configure({ ...config, values: this.values });
  }

  willUpdate() { this.push(); }

  updated() {
    const name = this.getAttribute('name') ?? '', data = new FormData();
    for (const value of this.values) data.append(name, value);
    this.internals.setFormValue(name && this.values.length ? data : null);
    const problem = this.disabled ? '' : this.texts.problem(this.behavior.problem);
    this.internals.setValidity(problem ? { customError: true } : {}, problem, this.find('list'));
    reveal(this.find('list'), this.renderRoot.querySelector<HTMLElement>(`#option-${this.behavior.state.active}`));
  }

  formResetCallback() {
    const value = this.getAttribute('value');
    this.behavior.reset(value !== null ? [value] : this.defaults());
  }

  private find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part="${name}"]`)!; }

  render() {
    const { error, active, options } = this.behavior.state;
    const text = this.texts.problem(error) || this.supporting;
    const groups = options.map((o) => o.group).filter((g, i, all) => i === 0 || g !== all[i - 1]);
    let index = 0;
    return html`
      <div part="label" id="label" class=${error ? 'error' : ''} @mousedown=${this.onLabel}>${this.label}${this.label && this.required ? ' *' : ''}</div>
      <div part="list" class=${error ? 'error' : ''} role="listbox" tabindex=${this.disabled ? -1 : 0}
        aria-labelledby=${this.label ? 'label' : nothing} aria-label=${this.label ? nothing : this.getAttribute('aria-label') ?? nothing}
        aria-describedby="support" aria-multiselectable=${this.multiple} aria-required=${this.required} aria-invalid=${!!error}
        aria-disabled=${this.disabled} aria-activedescendant=${active >= 0 ? `option-${active}` : nothing}
        @keydown=${this.onKey} @blur=${() => this.behavior.commit()}>
        ${groups.map((group) => {
          const items = [];
          while (index < options.length && options[index]!.group === group) items.push(this.item(options[index]!, index++));
          return group ? html`<div role="group" aria-label=${group}><div part="group" aria-hidden="true">${group}</div>${items}</div>` : items;
        })}
      </div>
      <div part="support" id="support" class="${error ? 'error' : ''} ${text ? '' : 'empty'}" aria-live="polite">${text}</div>`;
  }

  private item(option: ListItem, index: number) {
    const selected = this.behavior.checked(index);
    return html`<div part="option" id="option-${index}" role="option" class="${index === this.behavior.state.active ? 'active' : ''} ${option.supporting ? 'two-line' : ''}"
      aria-selected=${selected} aria-disabled=${option.disabled} @mousedown=${(e: Event) => e.preventDefault()}
      @click=${() => this.act(() => { this.find('list').focus(); this.behavior.select(index); })}>
      <span part="text"><span part="headline">${option.label}</span>${option.supporting ? html`<span part="supporting">${option.supporting}</span>` : nothing}</span>
      <span part="mark" aria-hidden="true"><svg part="check" viewBox="0 0 24 24">${this.icons.check}</svg></span>
    </div>`;
  }

  /** Runs an action with the current properties, even if they were set just before. */
  private act(action: () => void) {
    this.push();
    action();
  }

  /** A press on the label leads to the list. */
  private onLabel(e: Event) {
    e.preventDefault();
    this.focus();
  }

  private onKey(e: KeyboardEvent) {
    if (e.isComposing) return;
    this.push();
    const b = this.behavior;
    const keys: Record<string, () => void> = {
      ArrowDown: () => b.move(1), ArrowUp: () => b.move(-1), PageDown: () => b.move(10), PageUp: () => b.move(-10),
      Home: () => b.move(-Infinity), End: () => b.move(Infinity), Enter: () => b.select(), ' ': () => b.select(),
    };
    const typed = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key !== ' ' || b.searching());
    const action = typed ? () => b.search(e.key) : Object.hasOwn(keys, e.key) ? keys[e.key] : undefined;
    if (!action) return;
    action();
    e.preventDefault();
    e.stopPropagation();
  }
}
