/**
 * Binding of the chip area: an option field with multiple whose chosen values are chips in the
 * field, before the input, each with a button that removes it. Typing, the list, the keyboard and
 * the form: field-option/element.ts. The entry of the installed design draws it, and the chip;
 * without one, it renders headless.
 */
import { html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { AreaChipBehavior } from './behavior';
import { FieldOptionElement } from '../field-option/element';
import { areaChipHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

export abstract class AreaChipElement extends FieldOptionElement {
  protected static readonly component = 'area-chip';
  declare protected readonly designIcon: DesignIcon<'area-chip'>;
  /** Without a design: the headless chip area. An entry of the installed design replaces it. */
  static styles = areaChipHeadless;
  protected behavior = new AreaChipBehavior((reaction) => this.react(reaction));
  /** Index of the removed chip, whose place gets the focus after the next update. -1: none. */
  private follow = -1;

  constructor() {
    super();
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

  /** No clear button: of the areas, only the text area has one. Every chip removes its value. */
  protected get clearable() { return false; }

  /**
   * A chip for every chosen value in the field, kept by its value, the input after them. Its button
   * names the value, Delete and Backspace on it remove it as well. The input is still described by
   * the chosen values.
   */
  protected chips() {
    const { values } = this.behavior.state, { labels } = this.behavior, m = this.texts.messages;
    return html`<span part="chips" role="group" aria-label=${m.chosenValues} ?hidden=${!values.length}>${repeat(values, (value) => value,
      (value, i) => html`<h5-chip part="chip" removable ?disabled=${this.disabled} @remove=${(e: Event) => this.onRemove(e, value)}>${labels[i]}</h5-chip>`)}</span>
      <span id="chosen" hidden>${labels.length ? m.chosen(labels.join(', ')) : ''}</span>`;
  }

  /** The chip only asks to be removed. Its event stays in the area. */
  private onRemove(e: Event, value: string) {
    e.stopPropagation();
    this.follow = this.behavior.state.values.indexOf(value);
    this.act(() => this.behavior.remove(value));
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'area-chip': { defaults: 'variant'; icons: 'expand' | 'collapse' | 'remove' | 'clear' };
  }
}
