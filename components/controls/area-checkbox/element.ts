/**
 * Binding of the checkbox area: properties, events, form, keyboard, ARIA and the markup that
 * carries them. The entry of the installed design draws it; without one, it renders headless.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { AreaCheckboxBehavior, type AreaCheckboxConfig, type Reaction } from './behavior';
import { observeOptions, readOptions } from '../../shared/options';
import { FieldElement } from '../../shared/control-element';
import { same } from '../../shared/facet-element';
import type { AriaTarget } from '../../shared/aria';
import { areaCheckboxHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

/**
 * Several choices out of a few options, all visible, in an area like the field of the other areas.
 * Reads its checkboxes from <option> children, <option selected> are checked at first.
 */
export abstract class AreaCheckboxElement extends FieldElement {
  protected static readonly component = 'area-checkbox';
  declare protected readonly designIcon: DesignIcon<'area-checkbox'>;
  /** Without a design: the headless checkbox area. An entry of the installed design replaces it. */
  static styles = areaCheckboxHeadless;
  /** The variant headless; a design gives its own (DSGN-designs-share-one-interface §3). */
  protected static readonly defaults = { variant: 'outlined' };
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    name: { reflect: true },
    value: { attribute: false },
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
  /**
   * Name of the values in the form. Every checked option is an entry of its own, as with checkboxes
   * of the same name.
   */
  declare name: string;
  /** Values of the checked options. */
  declare value: string[];

  protected behavior = new AreaCheckboxBehavior((reaction) => this.react(reaction));
  private observer?: MutationObserver;
  private started = false;

  constructor() {
    super();
    this.name = '';
    this.value = [];
    // Only fires here when the focus leaves the whole group.
    this.addEventListener('focusout', () => this.behavior.commit());
  }

  /**
   * The box of a checkbox: the state layer, the icon `check` of the design and the mark drawn
   * headless; a design hides what it does not draw. Its button has the attribute aria-checked.
   */
  protected box() { return html`<span part="container"><span part="state"></span><svg part="icon" viewBox="0 0 24 24" aria-hidden="true">${this.designIcon('check')}</svg><span part="mark"></span></span>`; }

  connectedCallback() {
    super.connectedCallback();
    // Whether a required choice is missing depends on the options, so the form hears of them.
    const read = () => { this.push(); this.behavior.configure({ options: readOptions(this) }); this.formState(); };
    this.observer = observeOptions(this, read);
    // As with a native select, <option selected> is the initial value, unless the application set
    // one.
    if (!this.started && !this.value.length) this.value = this.defaults();
    this.started = true;
    read();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer?.disconnect();
  }

  private defaults() { return [...this.querySelectorAll('option')].filter((o) => o.defaultSelected).map((o) => o.value); }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    if (!same(this.value, this.behavior.state.value)) this.value = [...this.behavior.state.value];
    this.requestUpdate();
    this.emit(reaction);
  }

  /** Properties to behavior. */
  private push() {
    const s = this.behavior.state;
    const config: Partial<AreaCheckboxConfig> = { required: this.required, disabled: this.disabled, customError: this.error };
    // Options changed in this task, before the observer has reported them.
    const pending = !!this.observer?.takeRecords().length;
    if (pending) config.options = readOptions(this);
    const changed = pending || (Object.keys(config) as (keyof AreaCheckboxConfig)[]).some((key) => s[key] !== config[key]);
    if (changed || !same(s.value, this.value)) this.behavior.configure({ ...config, value: this.value });
  }

  willUpdate() { this.push(); }

  protected formState() {
    // name is reflected, so it is the attribute name that submit() takes.
    this.submit(this.value);
    this.validate(this.disabled ? '' : this.texts.problem(this.behavior.problem), this.renderRoot.querySelector<HTMLElement>('[part="option"]'));
  }

  formResetCallback() { this.behavior.reset(this.defaults()); }

  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('[part="group"]'), named: !!this.label }];
  }

  render() {
    const { state } = this.behavior;
    return html`
      <div part="group" class=${state.error ? 'error' : ''} role="group" aria-labelledby=${this.label ? 'label' : nothing} aria-describedby="support">
        <span part="label" id="label" @mousedown=${this.onLabel}>${this.labelContent}</span>
        <div part="area">${state.options.map((option, i) => html`
          <button part="option" type="button" role="checkbox" aria-checked=${this.behavior.checked(i)} aria-invalid=${!!state.error}
            ?disabled=${this.disabled || option.disabled} @click=${() => this.toggle(i)} @keydown=${this.onKey}>
            ${this.box()}<span part="text">${option.label}</span>
          </button>`)}</div>
      </div>
      ${this.supportText(state.error, false)}`;
  }

  private toggle(index: number) {
    this.push();
    this.behavior.toggle(index);
  }

  /** A press on the label leads to the first checkbox, without selecting the text. */
  private onLabel(e: Event) {
    e.preventDefault();
    this.focus();
  }

  /** Space toggles, as with every button. Enter submits the form instead. */
  private onKey(e: KeyboardEvent) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    this.internals.form?.requestSubmit();
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'area-checkbox': { defaults: 'variant'; icons: 'check' };
  }
}
