/** Binding of the combobox: properties, events, form, keyboard, ARIA and the markup that carries them. A renderer adds the look. */
import { LitElement, html, nothing, type PropertyDeclarations, type SVGTemplateResult } from 'lit';
import { ComboboxBehavior, type ComboboxConfig } from './behavior';
import { reveal } from '../shared/reveal';
import { Texts } from '../shared/texts';
import { observeOptions, readOptions, type Option } from '../shared/options';

/** Icons of the design, in a box of 24 × 24. expand: opens the list, collapse: closes it. */
export interface ComboboxIcons { expand: SVGTemplateResult; collapse: SVGTemplateResult }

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
  /** Value of the chosen option, with free also a typed text. */
  declare value: string;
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
    this.value = this.behavior.state.value;
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  });
  private observer?: MutationObserver;

  constructor(variant: ComboboxElement['variant']) {
    super();
    this.variant = variant;
    this.label = '';
    this.supporting = '';
    this.error = '';
    this.value = '';
    this.free = false;
    this.required = false;
    this.disabled = false;
  }

  connectedCallback() {
    super.connectedCallback();
    const read = () => { this.push(); this.behavior.configure({ options: readOptions(this) }); };
    this.observer = observeOptions(this, read);
    read();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer?.disconnect();
    this.behavior.close();
  }

  /** Properties to behavior. */
  private push() {
    const s = this.behavior.state;
    const config: Partial<ComboboxConfig> = { value: this.value, free: this.free, required: this.required, disabled: this.disabled, customError: this.error };
    if ((Object.keys(config) as (keyof ComboboxConfig)[]).some((key) => s[key] !== config[key])) this.behavior.configure(config);
  }

  willUpdate() { this.push(); }

  updated() {
    const problem = this.disabled ? '' : this.texts.problem(this.behavior.problem);
    this.internals.setFormValue(this.value);
    this.internals.setValidity(problem ? { customError: true } : {}, problem, this.find('input'));

    const { open, active } = this.behavior.state;
    const list = this.find('menu');
    if (this.isConnected && open !== list.matches(':popover-open')) list.togglePopover(open);
    if (open) reveal(list, this.renderRoot.querySelector<HTMLElement>(`#option-${active}`));
  }

  formResetCallback() { this.behavior.reset(this.getAttribute('value') ?? ''); }

  private find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part="${name}"]`)!; }

  render() {
    const { error, open, active, options, text } = this.behavior.state;
    const message = this.texts.problem(error) || this.supporting;
    const visible = this.behavior.visible;
    const groups = visible.map((i) => options[i]!.group).filter((g, i, all) => i === 0 || g !== all[i - 1]);
    let at = 0;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${text ? 'populated' : ''}">
        <input part="input" id="input" class="control" .value=${text} ?disabled=${this.disabled} autocomplete="off" spellcheck="false"
          role="combobox" aria-autocomplete="list" aria-expanded=${open} aria-controls="menu"
          aria-activedescendant=${open && active >= 0 ? `option-${active}` : nothing}
          aria-describedby="support" aria-required=${this.required} aria-invalid=${!!error}
          @input=${this.onInput} @change=${(e: Event) => e.stopPropagation()} @click=${() => this.act(() => this.behavior.open())}
          @keydown=${this.onKey} @blur=${() => this.behavior.commit()}>
        <label part="label" id="label" for="input">${this.label}${this.required ? ' *' : ''}</label>
        <span part="button" aria-hidden="true" @mousedown=${(e: Event) => e.preventDefault()} @click=${this.onButton}>
          <svg part="icon" viewBox="0 0 24 24">${open ? this.icons.collapse : this.icons.expand}</svg></span>
      </div>
      <div part="menu" id="menu" role="listbox" aria-labelledby="label" popover="manual" @mousedown=${(e: Event) => e.preventDefault()}>
        ${groups.map((group) => {
          const items = [];
          while (at < visible.length && options[visible[at]!]!.group === group) items.push(this.item(options[visible[at]!]!, visible[at++]!));
          return group ? html`<div role="group" aria-label=${group}><div part="group" aria-hidden="true">${group}</div>${items}</div>` : items;
        })}
      </div>
      <div part="support" id="support" class="${error ? 'error' : ''} ${message || this.required ? '' : 'empty'}" aria-live="polite">${message}</div>`;
  }

  private item(option: Option, index: number) {
    return html`<div part="option" id="option-${index}" role="option" class=${index === this.behavior.state.active ? 'active' : ''}
      aria-selected=${index === this.behavior.selected} aria-disabled=${option.disabled}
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
    const { open, active, text } = b.state;
    const chosen = open && active >= 0;
    const keys: Record<string, () => void> = open ? {
      ArrowDown: () => (e.altKey ? undefined : b.move(1)), ArrowUp: () => (e.altKey ? b.close() : b.move(-1)),
      PageDown: () => b.move(10), PageUp: () => b.move(-10), Escape: () => b.close(),
    } : {
      ArrowDown: () => b.open(), ArrowUp: () => b.open(),
      ...(text ? { Escape: () => b.clear() } : {}),
    };
    if (e.key === 'Tab') {
      // The focus moves on.
      if (chosen) b.select();
      return;
    }
    if (e.key === 'Enter') {
      if (chosen) b.select();
      else {
        b.commit();
        // The form checks and sends what the update passes on to it.
        this.updateComplete.then(() => this.internals.form?.requestSubmit());
      }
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
