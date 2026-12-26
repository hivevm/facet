/**
 * Binding of the text field: adds the affixes to the common part with the text area. Icon, clear button and keyboard: shared/field-element.ts.
 * A renderer adds the look.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { TextFieldBehavior } from './behavior';
import { TextElement } from '../../shared/text-element';
import type { InputAttributes } from '../../shared/field-element';

export abstract class TextFieldElement extends TextElement {
  static properties: PropertyDeclarations = {
    prefixText: { attribute: 'prefix-text' },
    suffixText: { attribute: 'suffix-text' },
  };
  /** Fixed text before and after the value, such as a currency or a unit. Not part of the value. */
  declare prefixText: string;
  declare suffixText: string;

  protected behavior = new TextFieldBehavior((reaction) => this.react(reaction));

  constructor(variant: TextFieldElement['variant']) {
    super(variant);
    this.prefixText = '';
    this.suffixText = '';
  }

  protected inputAttributes(): InputAttributes { return { describedby: 'prefix suffix support counter' }; }

  /** The prefix, after the icon. */
  protected beforeInput() {
    return this.prefixText ? html`<span part="prefix" id="prefix" class="affix">${this.prefixText}</span>` : nothing;
  }

  /** The suffix, before the buttons. */
  protected afterInput() {
    return this.suffixText ? html`<span part="suffix" id="suffix" class="affix">${this.suffixText}</span>` : nothing;
  }
}
