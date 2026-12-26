/**
 * Binding of the time field: adds to the common part with the date field either the time picker (pickers/time-picker) in a modal dialog,
 * or a list of suggestions in which the focus stays in the input. Which one: from the design. A renderer adds the look.
 */
import { html, type PropertyDeclarations } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { TimeFieldBehavior, type TimeFieldState } from './behavior';
import type { TimePickerElement } from '../../pickers/time-picker/element';
import type { OptionListElement } from '../../pickers/option-list/element';
import type { Option } from '../../shared/option';
import { DateTimeElement } from '../../shared/date-time-element';
import { reveal } from '../../shared/reveal';

export abstract class TimeFieldElement extends DateTimeElement<TimeFieldState> {
  static properties: PropertyDeclarations = { mode: {}, step: { type: Number } };
  /** Only for designs with the time picker: how it starts, with the dial or with inputs. */
  declare mode: 'dial' | 'input';
  /** Only for designs with a list: minutes between two suggestions. Other times can still be typed. */
  declare step: number;

  protected behavior = new TimeFieldBehavior((reaction) => this.react(reaction));
  /** Whether the time is chosen on the time picker in a modal dialog. Without: in a list of suggestions. From the design. */
  protected readonly picker: boolean = false;
  protected get action() { return this.picker ? this.texts.messages.chooseTime : this.texts.messages.showTimes; }
  /** The list: the focus stays in the input, the active suggestion is announced through it. */
  protected get kind() { return this.picker ? 'dialog' as const : 'listbox' as const; }

  /** Every opening gets a new time picker, at the value. */
  private openings = 0;
  private wasOpen = false;
  /** Whether the time picker gets the focus after the next update: when it opens. */
  private focusPicker = false;

  constructor(variant: TimeFieldElement['variant']) {
    super(variant);
    this.mode = 'dial';
    this.step = 30;
  }

  /** The time picker offers every minute. */
  protected config() { return { ...super.config(), step: this.picker ? 1 : this.step }; }
  protected blocks() { return this.picker; }
  protected active() {
    const { open, active } = this.behavior.state;
    return !this.picker && open && active >= 0 ? `option-${active}` : undefined;
  }

  willUpdate() {
    super.willUpdate();
    const { open } = this.behavior.state;
    if (open && !this.wasOpen && this.picker) {
      // The mode that was used last stays for the next time.
      const last = this.renderRoot.querySelector<TimePickerElement>('[part="picker"]');
      if (last) this.mode = last.mode;
      this.openings++;
      this.focusPicker = true;
    }
    this.wasOpen = open;
  }

  updated() {
    super.updated();
    const { open, active } = this.behavior.state;
    if (!open) return;
    // After the list, which shows the times.
    if (!this.picker) (this.find('list') as OptionListElement).updateComplete.then(() => reveal(this.find('menu'), this.renderRoot.querySelector<HTMLElement>(`#option-${active}`)));
    else if (this.focusPicker) this.find('picker').focus();
    this.focusPicker = false;
  }

  protected popup() { return this.picker ? this.clock() : this.list(); }

  private clock() {
    const { value, locale } = this.behavior.state, stop = (e: Event) => e.stopPropagation();
    return this.dialog(html`${keyed(this.openings, html`<h5-time-picker part="picker" .value=${value} .min=${this.min} .max=${this.max} .locale=${locale}
      .mode=${this.mode} ?modal=${this.modal} ?disabled=${this.disabled} @input=${stop}
      @change=${(e: Event) => { stop(e); this.behavior.confirm((e.target as TimePickerElement).value); }}
      @cancel=${(e: Event) => { stop(e); this.behavior.close(); }}></h5-time-picker>`)}`, '', this.texts.messages.selectTime);
  }

  /** The suggestions as options. Kept while they stay the same, so that the list does not take them anew every time. */
  private get suggestions(): Option[] {
    const b = this.behavior, times = b.times, key = `${b.state.locale} ${times.join()}`;
    if (key !== this.cached.key) this.cached = { key, options: times.map((t) => ({ value: t, label: b.label(t), group: '', disabled: false })) };
    return this.cached.options;
  }
  private cached: { key: string; options: Option[] } = { key: '', options: [] };

  /** The list: the option list (pickers/option-list) in the light DOM, so that the input can name the active time. */
  private list() {
    const { value, active } = this.behavior.state;
    const pick = (e: Event) => { const option = (e.target as Element).closest('[role="option"]'); if (option) this.behavior.pick(Number(option.id.slice('option-'.length))); };
    return html`<div part="menu" id="popup" popover="manual" @mousedown=${(e: Event) => e.preventDefault()} @click=${pick}>
      <h5-option-list part="list" id="listbox" controlled prefix="option-" aria-label=${this.label || this.texts.messages.time}
        .options=${this.suggestions} .values=${value ? [value] : []} .active=${active} ?disabled=${this.disabled}></h5-option-list></div>`;
  }

  protected onButton() {
    super.onButton();
    if (!this.picker) this.find('input').focus();
  }

  protected onKey(e: KeyboardEvent) {
    const b = this.behavior, { open } = b.state;
    const keys: Record<string, () => void> = {
      ArrowDown: () => b.move(1), ArrowUp: () => b.move(-1), PageDown: () => b.move(10), PageUp: () => b.move(-10), Enter: () => b.pick(),
    };
    if (this.picker || !open || e.isComposing || !Object.hasOwn(keys, e.key)) return super.onKey(e);
    e.preventDefault();
    keys[e.key]!();
  }
}
