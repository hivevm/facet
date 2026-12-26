/**
 * Binding of the chip area: a combobox with multiple whose chosen values are chips below the field, each with a button that removes it.
 * Typing, the list, the keyboard and the form: combobox/element.ts. A renderer adds the look and registers h5-chip of its design.
 */
import { html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { ChipAreaBehavior } from './behavior';
import { ComboboxElement } from '../combobox/element';

export abstract class ChipAreaElement extends ComboboxElement {
  protected behavior = new ChipAreaBehavior((reaction) => this.react(reaction));
  /** Index of the removed chip, whose place gets the focus after the next update. -1: none. */
  private follow = -1;

  constructor(variant: ChipAreaElement['variant']) {
    super(variant);
    this.multiple = true;
  }

  /** Always several values. */
  willUpdate() {
    this.multiple = true;
    super.willUpdate();
  }

  updated() {
    super.updated();
    if (this.follow < 0) return;
    // The next chip, or the one before it, or the input when none is left.
    const chips = this.renderRoot.querySelectorAll<HTMLElement>('[part="chip"]');
    (chips[Math.min(this.follow, chips.length - 1)] ?? this.control).focus();
    this.follow = -1;
  }

  /** The chosen values are below the field. */
  protected get inline() { return false; }

  /** A chip for every chosen value, kept by its value. Its button names the value, Delete and Backspace on it remove it as well. */
  protected belowField() {
    const { values } = this.behavior.state, { labels } = this.behavior;
    return html`<div part="chips" role="group" aria-label=${this.texts.messages.chosenValues} ?hidden=${!values.length}>${repeat(values, (value) => value,
      (value, i) => html`<h5-chip part="chip" removable ?disabled=${this.disabled} @remove=${(e: Event) => this.onRemove(e, value)}>${labels[i]}</h5-chip>`)}</div>`;
  }

  /** The chip only asks to be removed. Its event stays in the area. */
  private onRemove(e: Event, value: string) {
    e.stopPropagation();
    this.follow = this.behavior.state.values.indexOf(value);
    this.act(() => this.behavior.remove(value));
  }
}
