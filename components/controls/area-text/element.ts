/**
 * Binding of the text area: the markup, everything else comes from the common part with the text
 * field. As the only area it has the clear button of the fields (CMP-fields-on-one-base), beside
 * its first line. The entry of the installed design draws it; without one, it renders headless.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { trailing } from '../../shared/field-parts';
import { AreaTextBehavior } from './behavior';
import { TextElement } from '../../shared/text-element';
import type { AriaTarget } from '../../shared/aria';
import { areaTextHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

export abstract class AreaTextElement extends TextElement {
  protected static readonly component = 'area-text';
  declare protected readonly designIcon: DesignIcon<'area-text'>;
  /** Without a design: the headless text area. An entry of the installed design replaces it. */
  static styles = areaTextHeadless;
  /** The variant headless; a design gives its own (DSGN-designs-share-one-interface §3). */
  protected static readonly defaults = { variant: 'outlined' };
  static properties: PropertyDeclarations = {
    rows: { type: Number },
    maxRows: { type: Number, attribute: 'max-rows' },
  };
  /** Visible lines without much text. */
  declare rows: number;
  /** Grows with the text up to this number of lines, then it scrolls. */
  declare maxRows: number;

  protected behavior = new AreaTextBehavior((reaction) => this.react(reaction));

  constructor() {
    super();
    this.rows = 3;
    this.maxRows = 10;
  }

  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('.control'), named: !!this.label }];
  }

  /** Enter makes a new line; only the suggestion and the completions take keys. */
  protected onKey(e: KeyboardEvent) { this.offer(e); }

  render() {
    const { error } = this.behavior.state, buttons = this.buttons(), h = this.hints(), o = this.offers();
    // Numbers only: a text from data would reach the style as CSS.
    const rows = Number(this.rows) || 3, maxRows = Number(this.maxRows) || 10;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${this.value || this.offered ? 'populated' : ''} ${buttons.length ? 'with-trailing' : ''}"
        style="--rows: ${rows}; --max-rows: ${maxRows}; --buttons: ${buttons.length}">
        <textarea part="input" id="input" class="control" rows=${rows} .value=${this.value} ?disabled=${this.disabled} ?readonly=${this.readOnly}
          spellcheck=${h.spellcheck ?? nothing} autocapitalize=${h.autocapitalize ?? nothing} autocomplete=${h.autocomplete ?? nothing} inputmode=${h.inputmode ?? nothing}
          ?required=${this.required} aria-invalid=${error ? 'true' : 'false'} aria-describedby="support counter${o.describedby}"
          placeholder=${o.placeholder || nothing} aria-autocomplete=${o.controls ? 'list' : nothing} aria-controls=${o.controls ?? nothing}
          aria-activedescendant=${o.activedescendant || nothing}
          @input=${this.onInput} @change=${(e: Event) => e.stopPropagation()} @focus=${this.onFocus} @blur=${this.onBlur} @keydown=${this.onKey}></textarea>
        ${trailing(buttons, this.tooltip)}
        ${this.labelText()}
      </div>
      ${this.below()}`;
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'area-text': { defaults: 'variant'; icons: 'clear' };
  }
}
