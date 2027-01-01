/**
 * Common binding of text field and text area, the type text: the length and its counter, the
 * suggestion (CMP-text-completions-and-suggestion) and the completions
 * (CMP-text-completions-and-suggestion). Everything else: field-element.ts.
 */
import { html, nothing, type PropertyDeclarations, type PropertyValues } from 'lit';
import type { TextBehavior, TextState } from './text';
import { TypedFieldElement } from './field-element';
import { CompletionsBehavior } from './completions';
import { observeOptions, readOptions } from './options';
import { optionList } from './pickers/option-list/view';
import { reveal } from './reveal';

/** What the event completion carries: the value of the option taken. */
export interface CompletionDetail { value: string }

export abstract class TextElement extends TypedFieldElement<TextState> {
  static properties: PropertyDeclarations = {
    maxLength: { type: Number, attribute: 'maxlength' },
    suggestion: { hasChanged: () => true },
    completions: { type: Boolean, reflect: true },
  };
  declare maxLength: number;
  /**
   * A text offered as the value: shown in the empty field, taken by Tab or the right arrow, dropped
   * by typing (CMP-text-completions-and-suggestion).
   */
  declare suggestion: string;
  /**
   * Offers the <option> children in a list under the field while one types; taking one fires
   * completion (CMP-text-completions-and-suggestion).
   */
  declare completions: boolean;

  protected abstract behavior: TextBehavior;
  protected completer = new CompletionsBehavior(() => this.requestUpdate());
  /** Typing, or a text of the page, dropped the suggestion until it is set anew. */
  private dropped = false;
  private observer?: MutationObserver;

  constructor() {
    super();
    this.maxLength = 0;
    this.suggestion = '';
    this.completions = false;
  }

  protected config() { return { ...super.config(), maxLength: this.maxLength }; }

  connectedCallback() {
    super.connectedCallback();
    this.observer = observeOptions(this, () => this.readCompletions());
    this.readCompletions();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer?.disconnect();
    this.completer.focus(false);
  }

  private readCompletions() {
    this.completer.configure({ options: this.completions ? readOptions(this) : [] });
  }

  /** Lit passes what changed; the base class declares no parameter. */
  willUpdate(changed?: PropertyValues) {
    super.willUpdate();
    if (changed?.has('value') && this.value) this.dropped = true;
    if (changed?.has('suggestion')) this.dropped = false;
    if (changed?.has('completions')) this.readCompletions();
    this.completer.configure({ disabled: this.disabled || this.readOnly });
  }

  updated(changed: PropertyValues) {
    super.updated(changed);
    const menu = this.renderRoot.querySelector<HTMLElement>('#menu');
    if (!menu || !this.isConnected) return;
    const { open, active } = this.completer.state;
    if (open !== menu.matches(':popover-open')) menu.togglePopover(open);
    if (open) reveal(menu, this.renderRoot.querySelector<HTMLElement>(`#option-${active}`));
  }

  /** A field that shows the suggestion counts as filled: its label stands above it. */
  protected fieldClasses() { return this.offered ? 'populated' : ''; }

  /** Whether the empty field shows the suggestion. */
  protected get offered() {
    return !!this.suggestion && !this.dropped && !this.behavior.state.text && !this.disabled && !this.readOnly;
  }

  /** The attributes of the input for the suggestion and the completions. */
  protected offers() {
    const { open, active } = this.completer.state;
    return {
      placeholder: this.offered ? this.suggestion : '',
      describedby: this.offered ? ' suggestion' : '',
      controls: this.completions ? 'menu' : undefined,
      expanded: this.completions ? open : undefined,
      activedescendant: open && active >= 0 ? `option-${active}` : '',
    };
  }

  /**
   * An input drops the suggestion, also one that empties the field after the page set it anew, and
   * opens a closed list again.
   */
  protected onInput(e: Event) {
    this.dropped = true;
    this.completer.typed();
    super.onInput(e);
  }

  protected onFocus() { this.completer.focus(true); }

  protected onBlur() {
    this.completer.focus(false);
    super.onBlur();
  }

  /** Enter completes and sends the form, unless it takes a completion. */
  protected onKey(e: KeyboardEvent) {
    if (!this.offer(e)) super.onKey(e);
  }

  /**
   * The keys of the completions and of the suggestion. Whether the key was used.
   */
  protected offer(e: KeyboardEvent): boolean {
    // WebKit ends a composition with an Enter whose isComposing is false, but its keyCode 229.
    if (e.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return false;
    const c = this.completer, steps: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, PageDown: 10, PageUp: -10 };
    let used = false;
    if (c.state.open && !e.shiftKey && Object.hasOwn(steps, e.key)) {
      c.move(steps[e.key]!);
      used = true;
    } else if (c.state.open && e.key === 'Escape') {
      c.dismiss();
      // Not further: a dialog around the field stays open.
      e.stopPropagation();
      used = true;
    } else if (c.state.open && !e.shiftKey && (e.key === 'Enter' || e.key === 'Tab')) {
      used = this.complete();
    } else if (this.offered && !e.shiftKey && (e.key === 'Tab' || e.key === 'ArrowRight')) {
      this.take(this.suggestion);
      used = true;
    }
    if (used) e.preventDefault();
    return used;
  }

  /**
   * Takes an option, by default the one marked: fires completion, and unless the page cancels it,
   * the text becomes its value. The list closes until the next character typed.
   */
  protected complete(index?: number): boolean {
    const value = this.completer.take(index);
    if (value === null) return false;
    this.completer.dismiss();
    const detail: CompletionDetail = { value };
    if (this.dispatchEvent(new CustomEvent('completion', { detail, bubbles: true, composed: true, cancelable: true }))) this.take(value);
    return true;
  }

  /** Writes a text as if it were typed, the caret at its end. */
  private take(text: string) {
    this.dropped = true;
    this.push();
    this.behavior.input(text);
    this.updateComplete.then(() => this.input.setSelectionRange(text.length, text.length));
  }

  /** Supporting text or error, the counter, the suggestion for screen readers, the list. */
  protected below() {
    const { error } = this.behavior.state, { counter } = this.behavior;
    return html`<div class="below">
        ${this.support(!!counter)}
        ${counter ? html`<div part="counter" id="counter" class=${error ? 'error' : ''}>${counter}</div>` : nothing}
      </div>
      ${this.offered ? html`<span id="suggestion" hidden>${this.texts.messages.suggestion(this.suggestion)}</span>` : nothing}
      ${this.completions ? this.menu() : nothing}`;
  }

  /** The list of completions, under the field. */
  private menu() {
    const { options, active, open } = this.completer.state;
    return html`<div part="menu" id="menu" class="completions" role="listbox" aria-label=${this.label || nothing} popover="manual"
      @mousedown=${(e: Event) => e.preventDefault()}>
      ${optionList({ options, visible: open ? options.map((_, i) => i) : [], active, isSelected: (i) => i === active, select: (i) => this.complete(i) })}
    </div>`;
  }
}
