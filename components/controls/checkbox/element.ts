/**
 * Binding of the checkbox: adds indeterminate and required to the common part with the switch. The
 * entry of the installed design draws it; without one, it renders headless.
 */
import { html, type PropertyDeclarations } from 'lit';
import { CheckboxBehavior } from './behavior';
import { ToggleElement } from '../../shared/toggle-element';
import { Texts } from '../../shared/texts';
import { checkboxHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

export abstract class CheckboxElement extends ToggleElement {
  protected static readonly component = 'checkbox';
  declare protected readonly designIcon: DesignIcon<'checkbox'>;
  /** Without a design: the headless checkbox. An entry of the installed design replaces it. */
  static styles = checkboxHeadless;
  static properties: PropertyDeclarations = {
    indeterminate: { type: Boolean },
    required: { type: Boolean },
  };
  declare indeterminate: boolean;
  declare required: boolean;
  protected behavior = new CheckboxBehavior((reaction) => this.react(reaction));
  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);

  constructor() {
    super('checkbox');
    this.indeterminate = false;
    this.required = false;
    this.addEventListener('blur', () => { this.behavior.commit(); this.requestUpdate(); });
  }

  protected push() {
    this.behavior.configure({
      checked: this.checked, disabled: this.disabled, indeterminate: this.indeterminate, required: this.required,
    });
  }
  protected pull() {
    this.together(() => {
      super.pull();
      this.indeterminate = this.behavior.state.indeterminate;
    });
  }

  /**
   * Every part a design may draw: the target, the state layer, the box with the icon of the design,
   * `check` or `indeterminate`, and the mark drawn headless. A design hides what it does not draw.
   */
  render() {
    const on = this.checked || this.indeterminate;
    return html`<div part="root" class="${on ? 'on' : ''} ${this.indeterminate ? 'indeterminate' : ''} ${this.behavior.state.error ? 'error' : ''}"><span part="target"></span><span part="state"></span><span part="container"><svg part="icon" viewBox="0 0 24 24" aria-hidden="true">${this.designIcon(this.indeterminate ? 'indeterminate' : 'check')}</svg><span part="mark"></span></span></div>`;
  }

  updated() {
    super.updated();
    if (this.indeterminate) this.internals.ariaChecked = 'mixed';
    this.internals.ariaRequired = String(this.required);
    this.internals.ariaInvalid = String(!!this.behavior.state.error);
  }

  protected formState() {
    super.formState();
    this.validate(this.disabled ? '' : this.texts.problem(this.behavior.problem), null, { valueMissing: true });
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    checkbox: { icons: 'check' | 'indeterminate' };
  }
}
