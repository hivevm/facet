/** Binding of the date range field: properties, events, form, keyboard, ARIA and the markup that carries them. A renderer adds the look. */
import { html, type PropertyDeclarations, type SVGTemplateResult } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { DateRangeFieldBehavior, type DateRangeFieldConfig, type Reaction } from './behavior';
import type { CalendarElement } from '../../pickers/calendar/element';
import { FieldElement } from '../../shared/control-element';
import { holds } from '../../shared/field-element';

/** Icons of the design, in a box of 24 × 24. open: on the button that opens the calendar. */
export interface DateRangeFieldIcons { open: SVGTemplateResult }

/** Two dates, typed or chosen in one calendar with range (pickers/calendar): first the start, then the end. */
export abstract class DateRangeFieldElement extends FieldElement {
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    start: {},
    end: {},
    min: {},
    max: {},
    locale: {},
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
  /** First and last day, in the format yyyy-mm-dd, regardless of what the field shows. */
  declare start: string;
  declare end: string;
  declare min: string;
  declare max: string;
  /** Decides how dates are written. Without it: the language of the page. */
  declare locale: string;
  /** Both dates are needed. */
  declare required: boolean;

  /** Icons of the design, see DateRangeFieldIcons. */
  protected abstract readonly icons: DateRangeFieldIcons;

  protected behavior = new DateRangeFieldBehavior((reaction) => this.react(reaction));
  /** Whether the calendar gets the focus after the next update. */
  private focusCalendar = false;
  private rendering = false;
  /** Every opening gets a new calendar, at the dates. */
  private openings = 0;
  private wasOpen = false;

  constructor(variant: DateRangeFieldElement['variant']) {
    super();
    this.variant = variant;
    this.start = '';
    this.end = '';
    this.min = '';
    this.max = '';
    this.locale = '';
    // Only fires here when the focus leaves the whole component. An update may remove the element with the focus.
    this.addEventListener('focusout', (e) => {
      // Browsers do not report a focus that stays in the component, other environments do.
      if (!this.rendering && !holds(this, e.relatedTarget as Node | null)) this.behavior.commit();
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.behavior.close();
  }

  protected performUpdate() {
    this.rendering = true;
    try { super.performUpdate(); } finally { this.rendering = false; }
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    this.start = this.behavior.state.start;
    this.end = this.behavior.state.end;
    this.requestUpdate();
    this.emit(reaction);
  }

  /** Properties to behavior. */
  private push() {
    const { start, end, min, max, required, disabled } = this, s = this.behavior.state;
    const config: Partial<DateRangeFieldConfig> = { start, end, min, max, required, disabled, locale: this.locale || this.texts.lang, customError: this.error };
    if ((Object.keys(config) as (keyof DateRangeFieldConfig)[]).some((key) => s[key] !== config[key])) this.behavior.configure(config);
  }

  willUpdate() {
    this.push();
    const { open } = this.behavior.state;
    if (open && !this.wasOpen) this.openings++;
    this.wasOpen = open;
  }

  updated() {
    // Both under the name, first the start. Nothing while both are empty.
    this.submit(this.start || this.end ? [this.start, this.end] : []);
    this.validate(this.disabled ? '' : this.texts.problem(this.behavior.problem, this.hint), this.find('start'));
    const { open } = this.behavior.state, popup = this.find('panel');
    if (this.isConnected && open !== popup.matches(':popover-open')) popup.togglePopover(open);
    if (!this.focusCalendar || !open) return;
    this.focusCalendar = false;
    this.find('picker').focus();
  }

  formResetCallback() { this.behavior.reset(this.getAttribute('start') ?? '', this.getAttribute('end') ?? ''); }

  protected find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part~="${name}"]`)!; }

  /** Expected format, in the language of the page. */
  protected get hint() { return this.behavior.hint(this.texts.messages.dateFields); }

  render() {
    const { error, startText, endText, open } = this.behavior.state, m = this.texts.messages;
    const message = this.texts.problem(error, this.hint) || this.supporting;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${startText || endText ? 'populated' : ''}">
        <div part="input" class="control">
          ${this.input('start', startText, m.startDate)}<span part="separator" aria-hidden="true">–</span>${this.input('end', endText, m.endDate)}
        </div>
        <label part="label" id="label" for="start">${this.label}${this.required ? ' *' : ''}</label>
        <button part="button" type="button" aria-label=${m.chooseDates} aria-haspopup="dialog" aria-expanded=${open} aria-controls="popup"
          ?disabled=${this.disabled} @click=${this.onButton} @keydown=${this.onEscape}>
          <svg part="icon" viewBox="0 0 24 24" aria-hidden="true">${this.icons.open}</svg></button>
      </div>
      ${this.popup()}
      <div part="support" id="support" class="${error ? 'error' : ''} ${message || this.required ? '' : 'empty'}" aria-live="polite">${message}</div>`;
  }

  private input(which: 'start' | 'end', text: string, name: string) {
    const { error } = this.behavior.state;
    return html`<input part=${which} id=${which} .value=${text} ?disabled=${this.disabled} autocomplete="off" spellcheck="false"
      placeholder=${this.hint} ?required=${this.required} aria-labelledby="label ${which}-name" aria-invalid=${!!error} aria-describedby="support"
      @input=${(e: Event) => { e.stopPropagation(); this.act(() => this.behavior.input(which, (e.target as HTMLInputElement).value)); }}
      @change=${(e: Event) => { e.stopPropagation(); this.behavior.complete(which); }}
      @keydown=${this.onKey}><span class="name" id="${which}-name">${name}</span>`;
  }

  private popup() {
    const { start, end, min, max, locale } = this.behavior.state, stop = (e: Event) => e.stopPropagation();
    return html`<div part="panel" id="popup" role="dialog" aria-label=${this.texts.messages.chooseDates} popover="manual" @keydown=${this.onEscape}>
      ${keyed(this.openings, html`<h5-calendar part="picker" range .start=${start} .end=${end} .min=${min} .max=${max} .locale=${locale} ?disabled=${this.disabled}
        @input=${stop} @change=${(e: Event) => { stop(e); this.choose(e.target as CalendarElement); }}></h5-calendar>`)}</div>`;
  }

  /** A range chosen in the calendar. It closes, and the focus returns to the button. */
  private choose({ start, end }: CalendarElement) {
    this.behavior.pick(start, end);
    this.find('button').focus();
  }

  /** Runs an action with the current properties, even if they were set just before. */
  private act(action: () => void) {
    this.push();
    action();
  }

  private onButton() {
    this.act(() => this.behavior.toggle());
    if (this.behavior.state.open) this.focusCalendar = true;
  }

  private onKey(e: KeyboardEvent) {
    if (e.isComposing) return;
    this.onEscape(e);
    if (e.key === 'ArrowDown' && !this.behavior.state.open) {
      e.preventDefault();
      this.act(() => this.behavior.open());
      this.focusCalendar = true;
    } else if (e.key === 'Enter') {
      this.behavior.commit();
      // The form checks and sends what the update passes on to it.
      this.updateComplete.then(() => this.internals.form?.requestSubmit());
    }
  }

  private onEscape(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !this.behavior.state.open) return;
    // Not further: a dialog around the field stays open.
    e.preventDefault();
    e.stopPropagation();
    this.behavior.close();
    this.find('button').focus();
  }

}
