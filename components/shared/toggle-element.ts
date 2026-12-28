import { LitElement, type PropertyDeclarations } from 'lit';
import type { ToggleBehavior, ToggleReaction } from './toggle';
import { ControlElement } from './control-element';

/**
 * Common binding of checkbox and switch: properties, events, form and semantics. The element itself is the control:
 * it has the role and the focus, so that a surrounding label names and toggles it.
 */
export abstract class ToggleElement extends ControlElement {
  static shadowRootOptions = LitElement.shadowRootOptions;
  static properties: PropertyDeclarations = {
    checked: { type: Boolean },
    value: {},
  };
  declare checked: boolean;
  /** Sent with the form when checked. */
  declare value: string;

  protected abstract behavior: ToggleBehavior;

  constructor(role: 'checkbox' | 'switch') {
    super();
    this.checked = false;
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
    this.emit(reaction);
  }

  willUpdate() { this.push(); }

  updated() {
    this.tabIndex = this.disabled ? -1 : 0;
    this.internals.ariaChecked = String(this.checked);
    this.internals.ariaDisabled = String(this.disabled);
    super.updated();
  }

  protected formState() { this.submit(this.checked ? this.value : null); }

  /** As with native controls, the attribute is the initial value. */
  formResetCallback() {
    this.behavior.reset(this.hasAttribute('checked'));
    this.pull();
    this.requestUpdate();
  }
}
