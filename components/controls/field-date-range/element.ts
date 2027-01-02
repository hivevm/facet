/**
 * Binding of the date range field: properties, events, form, keyboard, ARIA and the markup that
 * carries them. The entry of the installed design draws it, with its icons; without one, it renders
 * headless.
 */
import { html, type PropertyDeclarations } from 'lit';
import { FieldDateRangeBehavior, type FieldDateRangeConfig, type Reaction } from './behavior';
import { CalendarView, type CalendarLook } from '../../shared/pickers/calendar/view';
import { FieldElement } from '../../shared/control-element';
import { holds } from '../../shared/field-element';
import { clearButton, leading, sides, trailing } from '../../shared/field-parts';
import type { AriaTarget } from '../../shared/aria';
import { headlessPickerButtons } from '../../shared/pickers/actions';
import { fieldDateRangeHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

/**
 * Two dates, typed or chosen in one calendar with range (shared/pickers/calendar/view.ts): first
 * the start, then the end.
 */
export abstract class FieldDateRangeElement extends FieldElement {
  protected static readonly component = 'field-date-range';
  declare protected readonly designIcon: DesignIcon<'field-date-range'>;
  /**
   * Without a design: the headless date range field. An entry of the installed design replaces it.
   */
  static styles = fieldDateRangeHeadless;
  /** The variant headless; a design gives its own (DSGN-designs-share-one-interface §3). */
  protected static readonly defaults = { variant: 'outlined' };
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    start: {},
    end: {},
    min: {},
    max: {},
    locale: {},
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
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
  /**
   * Shown, focusable and sent, but not changed and not checked, as a native readonly input
   * (CMP-read-only-and-hints). No clear button, no calendar.
   */
  declare readOnly: boolean;
  /** Both dates are needed. */
  declare required: boolean;

  /** The look of the calendar: the icons of the design. A range is taken at once, without OK. */
  protected get calendar(): CalendarLook {
    return { icons: { previous: this.designIcon('previous'), next: this.designIcon('next'), menu: this.designIcon('menu'), chosen: this.designIcon('chosen') }, confirms: false, buttons: headlessPickerButtons };
  }

  protected behavior = new FieldDateRangeBehavior((reaction) => this.react(reaction));
  /** Whether the calendar gets the focus after the next update. */
  private focusCalendar = false;
  private rendering = false;
  /** A range chosen in the calendar. It closes, and the focus returns to the button. */
  private picker = new CalendarView(this, this.texts, {
    change: ({ start, end }) => { this.behavior.pick(start, end); this.find('button').focus(); },
  });
  private wasOpen = false;

  constructor() {
    super();
    this.start = '';
    this.end = '';
    this.min = '';
    this.max = '';
    this.readOnly = false;
    this.locale = '';
    // Only fires here when the focus leaves the whole component. An update may remove the element
    // with the focus.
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
    this.together(() => {
      this.start = this.behavior.state.start;
      this.end = this.behavior.state.end;
    });
    this.requestUpdate();
    this.emit(reaction);
  }

  /** Properties to behavior. */
  private push() {
    const { start, end, min, max, required, disabled, readOnly } = this, s = this.behavior.state;
    const config: Partial<FieldDateRangeConfig> = { start, end, min, max, required, disabled, readOnly, locale: this.locale || this.texts.lang, customError: this.error };
    if ((Object.keys(config) as (keyof FieldDateRangeConfig)[]).some((key) => s[key] !== config[key])) this.behavior.configure(config);
  }

  willUpdate() {
    this.push();
    const { open } = this.behavior.state;
    if (open && !this.wasOpen) this.picker.open();
    this.wasOpen = open;
  }

  protected formState() {
    // Both under the name, first the start. Nothing while both are empty.
    this.submit(this.start || this.end ? [this.start, this.end] : []);
    this.validate(this.disabled || this.readOnly ? '' : this.texts.problem(this.behavior.problem, this.hint), this.find('start'));
  }

  updated() {
    super.updated();
    const { open } = this.behavior.state, popup = this.find('panel');
    if (this.isConnected && open !== popup.matches(':popover-open')) popup.togglePopover(open);
    if (!this.focusCalendar || !open) return;
    this.focusCalendar = false;
    this.picker.focus();
  }

  formResetCallback() { this.behavior.reset(this.getAttribute('start') ?? '', this.getAttribute('end') ?? ''); }

  protected find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part="${name}"]`)!; }

  /** Expected format, in the language of the page. */
  protected get hint() { return this.behavior.hint(this.texts.messages.dateFields); }

  protected ariaTargets(): AriaTarget[] {
    return (['start', 'end'] as const).map((which) => ({ control: this.renderRoot.querySelector<HTMLElement>(`#${which}`), named: !!this.label, nameSuffix: [`${which}-name`] }));
  }

  render() {
    const { error, startText, endText, open } = this.behavior.state, m = this.texts.messages;
    const clear = !this.required && this.behavior.canClear
      ? [clearButton(m.clear, this.designIcon('clear'), () => { this.find('start').focus(); this.act(() => this.behavior.clear()); })] : [];
    const buttons = this.readOnly ? clear : [...clear, html`<button part="button" type="button" aria-label=${m.chooseDates} data-tooltip=${m.chooseDates} aria-haspopup="dialog" aria-expanded=${open}
      aria-controls="popup" ?disabled=${this.disabled} @click=${this.onButton} @keydown=${this.onEscape}>
      <svg part="icon" viewBox="0 0 24 24" aria-hidden="true">${this.designIcon('open')}</svg></button>`];
    const side = sides(this, buttons.length);
    return html`
      <div part="field" class="${error ? 'error' : ''} ${startText || endText ? 'populated' : ''} ${side.classes}" style=${side.style}>
        ${leading(this, () => this.requestUpdate())}
        <div part="input" class="control">
          ${this.input('start', startText, m.startDate)}<span part="separator" aria-hidden="true">–</span>${this.input('end', endText, m.endDate)}
        </div>
        ${trailing(buttons, this.tooltip)}
        <label part="label" id="label" for="start">${this.labelContent}</label>
      </div>
      ${this.popup()}
      ${this.supportText(error, this.required, this.hint)}`;
  }

  private input(which: 'start' | 'end', text: string, name: string) {
    const { error } = this.behavior.state;
    return html`<input part=${which} id=${which} .value=${text} ?disabled=${this.disabled} ?readonly=${this.readOnly} autocomplete="off" spellcheck="false"
      placeholder=${this.hint} ?required=${this.required} aria-labelledby=${this.label ? `label ${which}-name` : `${which}-name`} aria-invalid=${!!error} aria-describedby="support"
      @input=${(e: Event) => { e.stopPropagation(); this.act(() => this.behavior.input(which, (e.target as HTMLInputElement).value)); }}
      @change=${(e: Event) => { e.stopPropagation(); this.behavior.complete(which); }}
      @keydown=${this.onKey}><span class="name" id="${which}-name">${name}</span>`;
  }

  private popup() {
    const { start, end, min, max, locale } = this.behavior.state;
    const calendar = { value: '', start, end, range: true, confirm: false, min, max, locale, disabled: this.disabled };
    return html`<div part="panel" id="popup" role="dialog" aria-label=${this.texts.messages.chooseDates} popover="manual" @keydown=${this.onEscape}>
      ${this.picker.render(calendar, false, this.calendar)}</div>`;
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

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'field-date-range': { defaults: 'variant'; icons: 'open' | 'clear' | 'previous' | 'next' | 'menu' | 'chosen' };
  }
}
