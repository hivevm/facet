/** Binding of the combobox: properties, events, form, keyboard, ARIA and the markup that carries them. A renderer adds the look. */
import { html, nothing, type PropertyDeclarations, type SVGTemplateResult } from 'lit';
import { ComboboxBehavior, type ComboboxConfig } from './behavior';
import { reveal } from '../../shared/reveal';
import { observeOptions, readOptions } from '../../shared/options';
import type { OptionListElement } from '../../pickers/option-list/element';
import { FieldElement } from '../../shared/control-element';
import { same } from '../../shared/facet-element';

/** Icons of the design, in a box of 24 × 24. expand: opens the list, collapse: closes it, remove: on a chosen value with multiple. */
export interface ComboboxIcons { expand: SVGTemplateResult; collapse: SVGTemplateResult; remove: SVGTemplateResult }

/** An input that filters its options while typing. Reads them from <option> and <optgroup> children. */
/** Start of the ids of the options. */
const OPTION = 'option-';

/** The options are shown by the option list (pickers/option-list) of the same design, in the light DOM of the list in the shadow root of the combobox. */
export abstract class ComboboxElement extends FieldElement {
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    value: {},
    values: { attribute: false },
    multiple: { type: Boolean, reflect: true },
    free: { type: Boolean },
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
  /** Value of the chosen option, with free also a typed text. With multiple the first value. Setting it chooses only this value. */
  declare value: string;
  /** All chosen values, in the order of the options. */
  declare values: string[];
  /** Several values can be chosen. They are shown in the field, every one is an entry of its own in the form. */
  declare multiple: boolean;
  /** Also accepts a text that is none of the options. */
  declare free: boolean;

  /** Icons of the design, see ComboboxIcons. */
  protected abstract readonly icons: ComboboxIcons;

  protected behavior = new ComboboxBehavior((reaction) => {
    const { value, values } = this.behavior.state;
    this.value = value;
    if (!same(this.values, values)) this.values = [...values];
    this.requestUpdate();
    this.emit(reaction);
  });
  private observer?: MutationObserver;
  private started = false;

  constructor(variant: ComboboxElement['variant']) {
    super();
    this.variant = variant;
    this.value = '';
    this.values = [];
    this.multiple = false;
    this.free = false;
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
    this.submit(this.multiple ? this.values : this.value);
    this.validate(this.disabled ? '' : this.texts.problem(this.behavior.problem), this.find('input'));

    const { open, active } = this.behavior.state;
    const list = this.find('menu');
    if (this.isConnected && open !== list.matches(':popover-open')) list.togglePopover(open);
    // After the list, which shows the options.
    if (open) this.find<OptionListElement>('list').updateComplete.then(() => reveal(list, this.renderRoot.querySelector<HTMLElement>(`#${OPTION}${active}`)));
  }

  formResetCallback() { this.behavior.reset(this.defaults()); }

  private find<T extends HTMLElement = HTMLElement>(name: string) { return this.renderRoot.querySelector<T>(`[part="${name}"]`)!; }

  render() {
    const { error, open, active, options, text, values, query } = this.behavior.state;
    const message = this.texts.problem(error) || this.supporting;
    const chosen = this.multiple && values.length > 0;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${text || chosen ? 'populated' : ''}">
        ${this.multiple ? this.chips() : nothing}
        <input part="input" id="input" class="control" .value=${text} ?disabled=${this.disabled} autocomplete="off" spellcheck="false"
          role="combobox" aria-autocomplete="list" aria-expanded=${open} aria-controls="listbox"
          aria-activedescendant=${open && active >= 0 ? `option-${active}` : nothing}
          aria-describedby=${chosen ? 'chosen support' : 'support'} aria-required=${this.required} aria-invalid=${!!error}
          @input=${this.onInput} @change=${(e: Event) => e.stopPropagation()} @click=${() => this.act(() => this.behavior.open())}
          @keydown=${this.onKey} @blur=${() => this.behavior.commit()}>
        <label part="label" id="label" for="input">${this.label}${this.required ? ' *' : ''}</label>
        <span part="button" aria-hidden="true" @mousedown=${(e: Event) => e.preventDefault()} @click=${this.onButton}>
          <svg part="icon" viewBox="0 0 24 24">${open ? this.icons.collapse : this.icons.expand}</svg></span>
      </div>
      <div part="menu" id="menu" popover="manual" @mousedown=${(e: Event) => e.preventDefault()} @click=${this.onPick}>
        <h5-option-list part="list" id="listbox" controlled prefix="option-" aria-labelledby="label" .options=${options} .values=${values}
          ?multiple=${this.multiple} .query=${query} .active=${active} ?disabled=${this.disabled}></h5-option-list>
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
