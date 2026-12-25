/** Binding of the combobox: properties, events, form, keyboard, ARIA and the markup that carries them. A renderer adds the look. */
import { LitElement, html, nothing, type PropertyDeclarations, type SVGTemplateResult } from 'lit';
import { ComboboxBehavior, type ComboboxConfig } from './behavior';
import { reveal } from '../shared/reveal';
import { Texts } from '../shared/texts';
import { observeOptions, readOptions, type Option } from '../shared/options';

/** Icons of the design, in a box of 24 × 24. expand: opens the list, collapse: closes it, remove: on a chosen value with multiple. */
export interface ComboboxIcons { expand: SVGTemplateResult; collapse: SVGTemplateResult; remove: SVGTemplateResult }

const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((v, i) => v === b[i]);

/** An input that filters its options while typing. Reads them from <option> and <optgroup> children. */
export abstract class ComboboxElement extends LitElement {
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
    free: { type: Boolean },
    required: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
  declare label: string;
  declare supporting: string;
  /** Own error message. Shown immediately, makes the combobox invalid until it is cleared. */
  declare error: string;
  /** Value of the chosen option, with free also a typed text. With multiple the first value. Setting it chooses only this value. */
  declare value: string;
  /** All chosen values, in the order of the options. */
  declare values: string[];
  /** Several values can be chosen. They are shown in the field, every one is an entry of its own in the form. */
  declare multiple: boolean;
  /** Also accepts a text that is none of the options. */
  declare free: boolean;
  declare required: boolean;
  declare disabled: boolean;

  /** Icons of the design, see ComboboxIcons. */
  protected abstract readonly icons: ComboboxIcons;

  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);
  private internals = this.attachInternals();
  protected behavior = new ComboboxBehavior((reaction) => {
    const { value, values } = this.behavior.state;
    this.value = value;
    if (!same(this.values, values)) this.values = [...values];
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  });
  private observer?: MutationObserver;
  private started = false;

  constructor(variant: ComboboxElement['variant']) {
    super();
    this.variant = variant;
    this.label = '';
    this.supporting = '';
    this.error = '';
    this.value = '';
    this.values = [];
    this.multiple = false;
    this.free = false;
    this.required = false;
    this.disabled = false;
  }

  connectedCallback() {
    super.connectedCallback();
    const read = () => { this.push(); this.behavior.configure({ options: readOptions(this) }); };
    this.observer = observeOptions(this, read);
    // As with a native select, <option selected> is the initial value with multiple, unless the application set one.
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

  /** Properties to behavior. A changed value chooses only this value, otherwise values counts. */
  private push() {
    const s = this.behavior.state;
    const config: Partial<ComboboxConfig> = { multiple: this.multiple, free: this.free, required: this.required, disabled: this.disabled, customError: this.error };
    const changed = (Object.keys(config) as (keyof ComboboxConfig)[]).some((key) => s[key] !== config[key]);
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
    this.internals.setValidity(problem ? { customError: true } : {}, problem, this.find('input'));

    const { open, active } = this.behavior.state;
    const list = this.find('menu');
    if (this.isConnected && open !== list.matches(':popover-open')) list.togglePopover(open);
    if (open) reveal(list, this.renderRoot.querySelector<HTMLElement>(`#option-${active}`));
  }

  formResetCallback() { this.behavior.reset(this.defaults()); }

  private find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part="${name}"]`)!; }

  render() {
    const { error, open, active, options, text, values } = this.behavior.state;
    const message = this.texts.problem(error) || this.supporting;
    const visible = this.behavior.visible;
    const groups = visible.map((i) => options[i]!.group).filter((g, i, all) => i === 0 || g !== all[i - 1]);
    const chosen = this.multiple && values.length > 0;
    let at = 0;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${text || chosen ? 'populated' : ''}">
        ${this.multiple ? this.chips() : nothing}
        <input part="input" id="input" class="control" .value=${text} ?disabled=${this.disabled} autocomplete="off" spellcheck="false"
          role="combobox" aria-autocomplete="list" aria-expanded=${open} aria-controls="menu"
          aria-activedescendant=${open && active >= 0 ? `option-${active}` : nothing}
          aria-describedby=${chosen ? 'chosen support' : 'support'} aria-required=${this.required} aria-invalid=${!!error}
          @input=${this.onInput} @change=${(e: Event) => e.stopPropagation()} @click=${() => this.act(() => this.behavior.open())}
          @keydown=${this.onKey} @blur=${() => this.behavior.commit()}>
        <label part="label" id="label" for="input">${this.label}${this.required ? ' *' : ''}</label>
        <span part="button" aria-hidden="true" @mousedown=${(e: Event) => e.preventDefault()} @click=${this.onButton}>
          <svg part="icon" viewBox="0 0 24 24">${open ? this.icons.collapse : this.icons.expand}</svg></span>
      </div>
      <div part="menu" id="menu" role="listbox" aria-labelledby="label" aria-multiselectable=${this.multiple ? 'true' : nothing} popover="manual"
        @mousedown=${(e: Event) => e.preventDefault()}>
        ${groups.map((group) => {
          const items = [];
          while (at < visible.length && options[visible[at]!]!.group === group) items.push(this.item(options[visible[at]!]!, visible[at++]!));
          return group ? html`<div role="group" aria-label=${group}><div part="group" aria-hidden="true">${group}</div>${items}</div>` : items;
        })}
      </div>
      <div part="support" id="support" class="${error ? 'error' : ''} ${message || this.required ? '' : 'empty'}" aria-live="polite">${message}</div>`;
  }

  /**
   * The chosen values with multiple. A press removes one, Backspace in the empty input the last one.
   * Screen readers hear them as the description of the input, not as buttons of their own.
   */
  private chips() {
    const { values } = this.behavior.state, { labels } = this.behavior, m = this.texts.messages;
    return html`<span part="chips" aria-hidden="true" @mousedown=${(e: Event) => e.preventDefault()}>${values.map((value, i) => html`
      <span part="chip" title=${m.remove(labels[i]!)} @click=${(e: Event) => { e.stopPropagation(); this.act(() => this.behavior.remove(value)); }}>
        <span part="chip-label">${labels[i]}</span><svg part="remove" viewBox="0 0 24 24">${this.icons.remove}</svg></span>`)}</span>
      <span id="chosen" hidden>${labels.length ? m.chosen(labels.join(', ')) : ''}</span>`;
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

  private onInput(e: Event) {
    e.stopPropagation();
    this.act(() => this.behavior.input((e.target as HTMLInputElement).value));
  }

  /** The button does not take the focus from the input, so that the input is not completed in between. */
  private onButton() {
    if (this.disabled) return;
    this.find('input').focus();
    this.act(() => this.behavior.toggle());
  }

  private onKey(e: KeyboardEvent) {
    if (e.isComposing) return;
    this.push();
    const b = this.behavior;
    const { open, active, text, multiple, values } = b.state;
    const chosen = open && active >= 0;
    const keys: Record<string, () => void> = open ? {
      ArrowDown: () => (e.altKey ? undefined : b.move(1)), ArrowUp: () => (e.altKey ? b.close() : b.move(-1)),
      PageDown: () => b.move(10), PageUp: () => b.move(-10), Escape: () => b.close(),
    } : {
      ArrowDown: () => b.open(), ArrowUp: () => b.open(),
      ...(text ? { Escape: () => b.clear() } : {}),
    };
    if (e.key === 'Tab') {
      // The focus moves on. With multiple, the values are what was chosen before.
      if (chosen && !multiple) b.select();
      return;
    }
    if (e.key === 'Enter') {
      if (chosen) b.select();
      else if (!(multiple && text.trim() && b.take())) {
        b.commit();
        // The form checks and sends what the update passes on to it.
        this.updateComplete.then(() => this.internals.form?.requestSubmit());
      }
      e.preventDefault();
      return;
    }
    if (e.key === 'Backspace' && multiple && !text && values.length && !(e.target as HTMLInputElement).selectionEnd) {
      b.remove(values[values.length - 1]!);
      e.preventDefault();
      return;
    }
    if (!Object.hasOwn(keys, e.key)) return;
    keys[e.key]!();
    // Not further: a dialog around the combobox stays open.
    e.preventDefault();
    e.stopPropagation();
  }
}
