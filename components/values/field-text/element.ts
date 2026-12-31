/**
 * Binding of the text field: adds the affixes to the common part with the text area. Icon, clear
 * button and keyboard: shared/field-element.ts. The entry of the installed design draws it; without
 * one, it renders headless.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { FieldTextBehavior } from './behavior';
import { TextElement } from '../../shared/text-element';
import type { InputAttributes } from '../../shared/field-element';
import { fieldTextHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

export abstract class FieldTextElement extends TextElement {
  protected static readonly component = 'field-text';
  declare protected readonly designIcon: DesignIcon<'field-text'>;
  /** Without a design: the headless text field. An entry of the installed design replaces it. */
  static styles = fieldTextHeadless;
  /** The variant headless; a design gives its own (DSGN-designs-share-one-interface §3). */
  protected static readonly defaults = { variant: 'outlined' };
  static properties: PropertyDeclarations = {
    prefixText: { attribute: 'prefix-text' },
    suffixText: { attribute: 'suffix-text' },
    pattern: {},
  };
  /** Fixed text before and after the value, such as a currency or a unit. Not part of the value. */
  declare prefixText: string;
  declare suffixText: string;
  /**
   * A format the whole value matches, as the native pattern. A value that does not is invalid;
   * title explains the format in the message (CMP-read-only-and-hints).
   */
  declare pattern: string;

  protected behavior = new FieldTextBehavior((reaction) => this.react(reaction));

  constructor() {
    super();
    this.prefixText = '';
    this.suffixText = '';
    this.pattern = '';
  }

  protected config() { return { ...super.config(), pattern: this.pattern }; }

  /** The title of the field explains its pattern in the message, as with a native input. */
  protected get hint() { return this.title; }

  protected inputAttributes(): InputAttributes {
    const { describedby, ...offers } = this.offers();
    return { ...offers, role: this.completions ? 'combobox' : undefined, describedby: `prefix suffix support counter${describedby}` };
  }

  /** The prefix, after the icon. */
  protected beforeInput() {
    return this.prefixText ? html`<span part="prefix" id="prefix" class="affix">${this.prefixText}</span>` : nothing;
  }

  /** The suffix, before the buttons. */
  protected afterInput() {
    return this.suffixText ? html`<span part="suffix" id="suffix" class="affix">${this.suffixText}</span>` : nothing;
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'field-text': { defaults: 'variant'; icons: 'clear' };
  }
}
