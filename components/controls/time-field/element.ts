/** Binding of the time field: adds the list of suggestions to the common part with the date field. A renderer adds the look. */
import { html, type PropertyDeclarations } from 'lit';
import { TimeFieldBehavior, type TimeFieldState } from './behavior';
import { DateTimeElement } from '../../shared/date-time-element';
import { reveal } from '../../shared/reveal';

/** The focus stays in the input, the active suggestion is announced through it. */
export abstract class TimeFieldElement extends DateTimeElement<TimeFieldState> {
  static properties: PropertyDeclarations = { mode: {}, step: { type: Number } };
  /** Only for designs with a dialog. The list has no modes. */
  declare mode: 'dial' | 'input';
  /** Minutes between two suggestions. Other times can still be typed. */
  declare step: number;

  protected behavior = new TimeFieldBehavior((reaction) => this.react(reaction));
  protected get action() { return this.texts.messages.showTimes; }
  protected readonly kind = 'listbox';

  constructor(variant: TimeFieldElement['variant']) {
    super(variant);
    this.mode = 'dial';
    this.step = 30;
  }

  protected config() { return { ...super.config(), step: this.step }; }
  protected active() { const { open, active } = this.behavior.state; return open && active >= 0 ? `option-${active}` : undefined; }

  updated() {
    super.updated();
    const { open, active } = this.behavior.state;
    if (open) reveal(this.find('menu'), this.renderRoot.querySelector<HTMLElement>(`#option-${active}`));
  }

  protected popup() {
    const { value, active } = this.behavior.state;
    return html`<div part="menu" id="popup" role="listbox" aria-label=${this.label || this.texts.messages.time} popover="manual" @mousedown=${(e: Event) => e.preventDefault()}>
      ${this.behavior.times.map((time, i) => html`<div part="option" id="option-${i}" role="option" class=${i === active ? 'active' : ''}
        aria-selected=${time === value} @click=${() => this.behavior.pick(i)}>${this.behavior.label(time)}</div>`)}</div>`;
  }

  protected onButton() {
    super.onButton();
    this.find('input').focus();
  }

  protected onKey(e: KeyboardEvent) {
    const b = this.behavior, { open } = b.state;
    const keys: Record<string, () => void> = {
      ArrowDown: () => b.move(1), ArrowUp: () => b.move(-1), PageDown: () => b.move(10), PageUp: () => b.move(-10), Enter: () => b.pick(),
    };
    if (!open || e.isComposing || !Object.hasOwn(keys, e.key)) return super.onKey(e);
    e.preventDefault();
    keys[e.key]!();
  }
}
