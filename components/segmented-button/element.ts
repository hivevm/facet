/** Binding of the segmented button: properties, events, form, keyboard and semantics. A renderer adds the look. */
import { LitElement, html, nothing } from 'lit';
import { SegmentedButtonBehavior } from './behavior';
import { observeOptions, readOptions } from '../shared/options';

/** Reads its segments from <option> children. */
export abstract class SegmentedButtonElement extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    label: {},
    value: {},
    disabled: { type: Boolean, reflect: true },
  };
  /** Name for screen readers. */
  declare label: string;
  declare value: string;
  declare disabled: boolean;

  private internals = this.attachInternals();
  private behavior = new SegmentedButtonBehavior((reaction) => {
    this.value = this.behavior.state.value;
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  });
  private observer?: MutationObserver;

  constructor() {
    super();
    this.label = '';
    this.value = '';
    this.disabled = false;
  }

  connectedCallback() {
    super.connectedCallback();
    const read = () => { this.push(); this.behavior.configure({ options: readOptions(this) }); };
    this.observer = observeOptions(this, read);
    read();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer?.disconnect();
  }

  /** Properties to behavior. */
  private push() {
    const s = this.behavior.state;
    if (s.value !== this.value || s.disabled !== this.disabled) this.behavior.configure({ value: this.value, disabled: this.disabled });
  }

  willUpdate() { this.push(); }
  updated() { this.internals.setFormValue(this.value); }
  formResetCallback() { this.behavior.reset(this.getAttribute('value') ?? ''); }

  /** What a renderer adds in front of the label of the selected segment. */
  protected mark(): unknown { return nothing; }

  render() {
    const { selected, entry, state } = this.behavior;
    return html`<div part="group" role="radiogroup" aria-label=${this.label || nothing} aria-disabled=${this.disabled}>
      ${state.options.map((option, i) => html`
        <button part=${i === selected ? 'segment selected' : 'segment'} type="button" role="radio" aria-checked=${i === selected}
          tabindex=${i === entry ? 0 : -1} ?disabled=${this.disabled || option.disabled}
          @click=${() => { this.push(); this.behavior.select(i); }} @keydown=${(e: KeyboardEvent) => this.onKey(e, i)}>
          ${i === selected ? this.mark() : nothing}
          <span part="label">${option.label}</span>
        </button>`)}
    </div>`;
  }

  private onKey(e: KeyboardEvent, index: number) {
    const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, 1 | -1>)[e.key];
    if (!step) return;
    e.preventDefault();
    this.push();
    this.behavior.move(step, index);
    this.renderRoot.querySelectorAll('button')[this.behavior.entry]?.focus();
  }
}
