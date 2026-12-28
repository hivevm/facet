/**
 * Binding of the switch: everything comes from the common part with the checkbox. A renderer adds
 * the look.
 */
import { SwitchBehavior } from './behavior';
import { ToggleElement } from '../../shared/toggle-element';

export abstract class SwitchElement extends ToggleElement {
  protected behavior = new SwitchBehavior((reaction) => this.react(reaction));

  constructor() { super('switch'); }
}
