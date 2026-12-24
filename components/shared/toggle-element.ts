import { LitElement, type PropertyDeclarations } from 'lit';
import type { ToggleBehavior, ToggleReaction } from './toggle';

/**
 * Common binding of checkbox and switch: properties, events, form and semantics. The element itself is the control:
 * it has the role and the focus, so that a surrounding label names and toggles it.
 */
export abstract class ToggleElement extends LitElement {
  static formAssociated = true;
  static properties: PropertyDeclarations = {
    checked: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
    value: {},
  };
  declare checked: boolean;
  declare disabled: boolean;
  /** Sent with the form when checked. */
  declare value: string;

  protected internals = this.attachInternals();
  protected abstract behavior: ToggleBehavior;

  constructor(role: 'checkbox' | 'switch') {
    super();
    this.checked = false;
    this.disabled = false;
    this.value = 'on';
    this.internals.role = role;
    this.addEventListener('click', (e) => {
      this.push();
      if (!this.behavior.toggle()) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    this.addEventListener('keydown', (e) => {
      if (e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) this.click();
      } else if (e.key === 'Enter') this.internals.form?.requestSubmit();
    });
  }

  /** Properties to behavior. */
  protected push() { this.behavior.configure({ checked: this.checked, disabled: this.disabled }); }
  /** Behavior to properties. */
  protected pull() { this.checked = this.behavior.state.checked; }

  protected react(reaction: ToggleReaction) {
    this.pull();
    this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  }

  willUpdate() { this.push(); }

  updated() {
    this.tabIndex = this.disabled ? -1 : 0;
    this.internals.ariaChecked = String(this.checked);
    this.internals.ariaDisabled = String(this.disabled);
    this.internals.setFormValue(this.checked ? this.value : null);
  }

  /** As with native controls, the attribute is the initial value. */
  formResetCallback() {
    this.behavior.reset(this.hasAttribute('checked'));
    this.pull();
    this.requestUpdate();
  }
}
