/** Binding of the text area: the markup, everything else comes from the common part with the text field. A renderer adds the look. */
import { html, type PropertyDeclarations } from 'lit';
import { TextAreaBehavior } from './behavior';
import { TextElement } from '../../shared/text-element';

export abstract class TextAreaElement extends TextElement {
  static properties: PropertyDeclarations = {
    rows: { type: Number },
    maxRows: { type: Number, attribute: 'max-rows' },
  };
  /** Visible lines without much text. */
  declare rows: number;
  /** Grows with the text up to this number of lines, then it scrolls. */
  declare maxRows: number;

  protected behavior = new TextAreaBehavior((reaction) => this.react(reaction));

  constructor(variant: TextAreaElement['variant']) {
    super(variant);
    this.rows = 3;
    this.maxRows = 10;
  }

  render() {
    const { error } = this.behavior.state;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${this.value ? 'populated' : ''}" style="--rows: ${this.rows}; --max-rows: ${this.maxRows}">
        <textarea part="input" id="input" class="control" rows=${this.rows} .value=${this.value} ?disabled=${this.disabled}
          ?required=${this.required} aria-invalid=${error ? 'true' : 'false'} aria-describedby="support counter"
          @input=${this.onInput} @change=${(e: Event) => e.stopPropagation()} @blur=${() => this.behavior.commit()}></textarea>
        ${this.labelText()}
      </div>
      ${this.below()}`;
  }
}
