/** Date field whose calendar is confirmed: with menus for month and year, beside the field or, in narrow windows, as a modal dialog. */
import { html, nothing, type SVGTemplateResult, type TemplateResult } from 'lit';
import type { Choice, View } from './behavior';
import { DAY, DateFieldElement, type DateFieldIcons } from './element';

/** Icons of the design, in a box of 24 × 24. menu: on the buttons for month and year, chosen: at the selected month or year. */
export interface DateDialogIcons extends DateFieldIcons { menu: SVGTemplateResult; chosen: SVGTemplateResult }

export abstract class DateDialogElement extends DateFieldElement {
  /** Buttons to cancel and confirm, with the design of the renderer. */
  protected abstract actions(cancel: () => void, confirm: () => void, canConfirm: boolean): TemplateResult;

  protected abstract readonly icons: DateDialogIcons;
  /** Media query of the windows in which the calendar opens as a modal dialog. From the design. */
  protected abstract readonly narrow: string;

  protected blocks() { return matchMedia(this.narrow).matches; }

  protected popup() {
    const b = this.behavior, { view, draft, open } = b.state, { modal } = this, m = this.texts.messages;
    const cancel = () => { b.close(); this.find('button').focus(); };
    const confirm = () => { b.confirm(); this.find('button').focus(); };
    return this.dialog(html`<div class="layout" @mousedown=${this.keepFocus}>
      ${modal ? html`<div part="top"><div part="supporting" id="name">${m.selectDate}</div><div part="headline" aria-live="polite">${b.headline || m.selectedDate}</div></div>`
        : html`<span class="name" id="name">${this.action}</span>`}
      <div part="header" class=${view}>
        <span class="name" id="title" aria-live=${open ? 'polite' : nothing}>${b.title}</span>
        ${modal ? html`${this.menu('years', b.title)}${this.page(-1, m.previousMonth)}${this.page(1, m.nextMonth)}` : html`
          <div class="group">${this.page(-1, m.previousMonth)}${this.menu('months', b.month)}${this.page(1, m.nextMonth)}</div>
          <div class="group">${this.page(-12, m.previousYear)}${this.menu('years', b.year)}${this.page(12, m.nextYear)}</div>`}
      </div>
      ${view === 'days' ? this.calendar(draft, !modal) : this.list(view, view === 'months' ? b.months : b.years)}
      ${view === 'days' || modal ? this.actions(cancel, confirm, b.canConfirm) : nothing}</div>`, 'name');
  }

  /** Button that opens the choice of months or years, or returns to the days. */
  private menu(view: Exclude<View, 'days'>, text: string) {
    const b = this.behavior, expanded = b.state.view === view;
    return html`<button part="menu-button" type="button" data-view=${view} aria-label=${`${this.viewName(view)}: ${text}`} aria-expanded=${expanded} aria-controls="choices"
      ?disabled=${b.state.view !== 'days' && !expanded} @click=${() => { if (expanded) this.back(); else { b.show(view); this.follow = SELECTED; } }}>${text}
      <svg part="arrow" viewBox="0 0 24 24" aria-hidden="true">${this.icons.menu}</svg></button>`;
  }

  private list(view: Exclude<View, 'days'>, choices: Choice[]) {
    return html`<div part="choices" id="choices" class=${view} role="listbox" aria-label=${this.viewName(view)} @keydown=${this.onListKey}>
      ${choices.map(({ value, label, selected, disabled }) => html`<button part="choice ${selected ? 'chosen' : ''}" type="button" role="option"
        aria-selected=${selected} tabindex=${selected ? 0 : -1} ?disabled=${disabled}
        @click=${() => { this.back(() => this.behavior.jump(value)); }}><svg part="check" viewBox="0 0 24 24" aria-hidden="true">${this.icons.chosen}</svg>${label}</button>`)}</div>`;
  }

  private viewName(view: Exclude<View, 'days'>) { return view === 'months' ? this.texts.messages.month : this.texts.messages.year; }

  /** To the days. The focus returns to the button that opened the list. */
  private back(how = () => this.behavior.show('days')) {
    this.follow = `[data-view="${this.behavior.state.view}"]`;
    how();
  }

  updated() {
    // Before the focus moves there, so that the list does not only scroll to its edge.
    if (this.follow === SELECTED) this.renderRoot.querySelector(SELECTED)?.scrollIntoView({ block: 'center' });
    super.updated();
  }

  protected press(date: string) {
    this.behavior.select(date);
    this.follow = DAY;
  }

  /** First closes an open list, then the calendar. */
  protected onEscape(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !this.behavior.state.open || this.behavior.state.view === 'days') return super.onEscape(e);
    e.preventDefault();
    e.stopPropagation();
    this.back();
  }

  private onListKey(e: KeyboardEvent) {
    const items = [...(e.currentTarget as Element).querySelectorAll<HTMLElement>('button:not(:disabled)')], at = items.indexOf(e.target as HTMLElement);
    // The years of a modal dialog stand in three columns.
    const row = this.modal ? 3 : 1;
    const to = ({ ArrowDown: at + row, ArrowUp: at - row, ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: items.length - 1 } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    items[to]?.focus();
  }
}

/** Selected entry of the list. */
const SELECTED = '[part~="chosen"]';
