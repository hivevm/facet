/**
 * Binding of the option field: the input that filters, the chips with multiple, its keyboard and
 * ARIA. Options, form and menu: shared/options-field-element.ts. The entry of the installed design
 * draws it; without one, it renders headless. Icons of the design by their meaning: expand opens
 * the list, collapse closes it, remove is on a chosen value with multiple, clear on the clear
 * button.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { FieldOptionBehavior } from './behavior';
import { OptionsFieldElement } from '../../shared/options-field-element';
import { clearButton, leading, sides, trailing } from '../../shared/field-parts';
import type { AriaTarget } from '../../shared/aria';
import { fieldOptionHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

/**
 * An input that filters its options while typing. Reads them from <option> and <optgroup> children.
 */
export abstract class FieldOptionElement extends OptionsFieldElement {
  protected static readonly component: string = 'field-option';
  declare protected readonly designIcon: DesignIcon<'field-option'>;
  /** Without a design: the headless option field. An entry of the installed design replaces it. */
  static styles = fieldOptionHeadless;
  static properties: PropertyDeclarations = {
    free: { type: Boolean },
  };
  /** Also accepts a text that is none of the options; then it is the value. */
  declare free: boolean;

  protected behavior = new FieldOptionBehavior((reaction) => this.react(reaction));

  constructor() {
    super();
    this.free = false;
  }

  protected config() { return { ...super.config(), free: this.free }; }

  protected get control() { return this.find('input'); }

  /**
   * Whether the clear button is there: with a text or a value, when the option field is not
   * required (CMP-fields-share-anatomy).
   */
  protected get clearable() { return !this.required && this.behavior.canClear; }

  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('.control'), named: !!this.label }, { control: this.renderRoot.querySelector<HTMLElement>('#menu'), named: !!this.label }];
  }

  render() {
    const { error, open, active, text, values } = this.behavior.state;
    const chosen = this.multiple && values.length > 0;
    const clear = this.clearable
      ? [clearButton(this.texts.messages.clear, this.designIcon('clear'), () => { this.find('input').focus(); this.act(() => this.behavior.empty()); })] : [];
    const buttons = [...clear, html`<span part="button" aria-hidden="true" @mousedown=${(e: Event) => e.preventDefault()} @click=${this.onButton}>
          <svg part="icon" viewBox="0 0 24 24">${this.designIcon(open ? 'collapse' : 'expand')}</svg></span>`];
    const side = sides(this, buttons.length);
    return html`
      <div part="field" class="${error ? 'error' : ''} ${text || chosen ? 'populated' : ''} ${side.classes}" style=${side.style}>
        ${leading(this, () => this.requestUpdate())}
        ${this.multiple ? this.chips() : nothing}
        <input part="input" id="input" class="control" .value=${text} ?disabled=${this.disabled} autocomplete="off" spellcheck="false"
          role="combobox" aria-autocomplete="list" aria-expanded=${open} aria-controls="menu"
          aria-activedescendant=${open && active >= 0 ? `option-${active}` : nothing}
          aria-describedby=${chosen ? 'chosen support' : 'support'} aria-required=${this.required} aria-invalid=${!!error}
          @input=${this.onInput} @change=${(e: Event) => e.stopPropagation()} @click=${() => this.act(() => this.behavior.open())}
          @keydown=${this.onKey} @blur=${() => this.behavior.commit()}>
        ${trailing(buttons, this.tooltip)}
        <label part="label" id="label" for="input">${this.labelContent}</label>
      </div>
      ${this.menu(this.behavior.visible)}
      ${this.supportText(error, this.required)}`;
  }

  /**
   * The chosen values with multiple. A press removes one, Backspace in the empty input the last
   * one. Screen readers hear them as the description of the input, not as buttons of their own. The
   * chip area shows chips with buttons.
   */
  protected chips() {
    const { values } = this.behavior.state, { labels } = this.behavior, m = this.texts.messages;
    return html`<span part="chips" aria-hidden="true" @mousedown=${(e: Event) => e.preventDefault()}>${values.map((value, i) => html`
      <span part="chip" title=${m.remove(labels[i]!)} @click=${(e: Event) => { e.stopPropagation(); this.act(() => this.behavior.remove(value)); }}>
        <span part="chip-label">${labels[i]}</span><svg part="remove" viewBox="0 0 24 24">${this.designIcon('remove')}</svg></span>`)}</span>
      <span id="chosen" hidden>${labels.length ? m.chosen(labels.join(', ')) : ''}</span>`;
  }

  private onInput(e: Event) {
    e.stopPropagation();
    this.act(() => this.behavior.input((e.target as HTMLInputElement).value));
  }

  /**
   * The button does not take the focus from the input, so that the input is not completed in
   * between.
   */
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
    // Not further: a dialog around the option field stays open.
    e.preventDefault();
    e.stopPropagation();
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'field-option': { defaults: 'variant'; icons: 'expand' | 'collapse' | 'remove' | 'clear' };
  }
}
