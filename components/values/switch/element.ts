/**
 * Binding of the switch: everything comes from the common part with the checkbox. The entry of the
 * installed design draws it; without one, it renders headless.
 */
import { html } from 'lit';
import { SwitchBehavior } from './behavior';
import { ToggleElement } from '../../shared/toggle-element';
import { switchHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

export abstract class SwitchElement extends ToggleElement {
  protected static readonly component = 'switch';
  declare protected readonly designIcon: DesignIcon<'switch'>;
  /** Without a design: the headless switch. An entry of the installed design replaces it. */
  static styles = switchHeadless;
  protected behavior = new SwitchBehavior((reaction) => this.react(reaction));

  constructor() { super('switch'); }

  /**
   * Every part a design may draw: the track, the target, and at the place of the handle its state
   * layer and the handle. A design hides what it does not draw.
   */
  render() {
    return html`<div part="track" class=${this.checked ? 'on' : ''}><span part="target"></span><span part="position"><span part="state"></span><span part="handle"></span></span></div>`;
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    switch: { };
  }
}
