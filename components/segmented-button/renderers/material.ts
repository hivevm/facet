import { LitElement, css, html, nothing } from 'lit';
import design from '../spec/design.json';
import { SegmentedButtonBehavior } from '../behavior';
import { color, px } from '../../shared/field';
import { observeOptions, readOptions } from '../../shared/options';

const d = design.sizes.default;
const { selected, unselected } = design.variants;

/** Reads its segments from <option> children. */
export class H5SegmentedButton extends LitElement {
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

  render() {
    const { selected, entry, state } = this.behavior;
    return html`<div part="group" role="radiogroup" aria-label=${this.label || nothing} aria-disabled=${this.disabled}>
      ${state.options.map((option, i) => html`
        <button part=${i === selected ? 'segment selected' : 'segment'} type="button" role="radio" aria-checked=${i === selected}
          tabindex=${i === entry ? 0 : -1} ?disabled=${this.disabled || option.disabled}
          @click=${() => { this.push(); this.behavior.select(i); }} @keydown=${(e: KeyboardEvent) => this.onKey(e, i)}>
          ${i === selected ? html`<svg part="check" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"></path></svg>` : nothing}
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

  static styles = css`
    :host { display: inline-block; vertical-align: middle; }
    [part="group"] { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; }
    button {
      position: relative; display: flex; align-items: center; justify-content: center; gap: ${px(d.gap)};
      box-sizing: border-box; height: ${px(d.height)}; margin: 0; border: 0; background: transparent;
      /* As wide as with the check mark, so that nothing moves on selection. */
      padding: 0 ${px(d.padding + (d.icon + d.gap) / 2)};
      box-shadow: inset 0 0 0 ${px(d.outline)} ${color(unselected.outline)}; color: ${color(unselected.label)};
      font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); font-size: ${px(d.fontSize)}; font-weight: 500;
      white-space: nowrap; cursor: pointer;
    }
    button + button { margin-left: ${px(-d.outline)}; }
    button:first-child { border-radius: ${px(d.height / 2)} 0 0 ${px(d.height / 2)}; }
    button:last-child { border-radius: 0 ${px(d.height / 2)} ${px(d.height / 2)} 0; }
    button:only-child { border-radius: ${px(d.height / 2)}; }
    button[aria-checked="true"] {
      padding: 0 ${px(d.padding)}; background: ${color(selected.container)}; color: ${color(selected.label)};
      box-shadow: inset 0 0 0 ${px(d.outline)} ${color(selected.outline)};
    }
    /* Touch target */
    button::before { content: ""; position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); height: ${px(design.minTouchTarget)}; }
    /* State layer */
    button::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: currentColor; opacity: 0; pointer-events: none; }
    button:hover::after { opacity: .08; }
    button:focus-visible::after, button:active::after { opacity: .1; }
    button:focus-visible { z-index: 1; outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }
    button:disabled { cursor: default; opacity: .38; }
    button:disabled::after { display: none; }
    [part="check"] { flex: none; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; }
    @media (forced-colors: active) { button[aria-checked="true"] { outline: 2px solid Highlight; outline-offset: -2px; } }
  `;
}

customElements.define('h5-segmented-button', H5SegmentedButton);
