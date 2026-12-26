/** Binding of the color field: adds the swatch and the color picker to the common part of the fields. A renderer adds the look. */
import { html, nothing } from 'lit';
import { ColorFieldBehavior, type ColorFieldState } from './behavior';
import { ColorPickerView } from '../../shared/pickers/color-picker/view';
import { PickerFieldElement } from '../../shared/field-element';

export abstract class ColorFieldElement extends PickerFieldElement<ColorFieldState> {
  /** Color as #rrggbb. Empty: no color, or the text is not a color. */
  declare value: string;

  protected behavior = new ColorFieldBehavior((reaction) => this.react(reaction));
  private picker = new ColorPickerView(this, this.texts, {
    input: (value) => this.behavior.choose(value),
    change: () => this.behavior.commit(),
  });

  protected get hint() { return this.behavior.hint; }
  protected opened(panel: HTMLElement) { panel.querySelector('input')!.focus(); }

  render() {
    const { error, text, open, value } = this.behavior.state, m = this.texts.messages;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${text ? 'populated' : ''}">
        <input part="input" id="input" class="control" .value=${text} ?disabled=${this.disabled} maxlength="7"
          autocomplete="off" autocapitalize="off" spellcheck="false" ?required=${this.required} aria-required=${this.required}
          aria-invalid=${!!error} aria-describedby="support"
          @input=${(e: Event) => { e.stopPropagation(); this.behavior.input((e.target as HTMLInputElement).value); }}
          @change=${(e: Event) => { e.stopPropagation(); this.behavior.commit(); }}
          @keydown=${this.onKey}>
        ${this.labelText()}
        <button part="button" type="button" aria-label=${m.chooseColor} aria-haspopup="dialog" aria-expanded=${open} aria-controls="panel"
          ?disabled=${this.disabled} @click=${this.onButton} @keydown=${this.onEscape}>
          <span part="swatch" class=${value ? '' : 'empty'} style=${value ? `background: ${value}` : nothing}></span></button>
      </div>
      <div part="panel" id="panel" role="dialog" aria-label=${this.label || m.color} popover="manual"
        @keydown=${this.onEscape} @mousedown=${this.keepFocus}>
        ${this.picker.render({ value, disabled: this.disabled })}
      </div>
      ${this.support()}`;
  }

  private onKey(e: KeyboardEvent) {
    this.onEscape(e);
    if (e.key === 'Enter' && !e.isComposing) this.enter();
  }

  protected onEscape(e: KeyboardEvent) {
    const { open } = this.behavior.state;
    super.onEscape(e);
    if (open && !this.behavior.state.open) this.find('button').focus();
  }

  /** A press beside the sliders must not take the focus away from them. */
  private keepFocus(e: Event) {
    if (!(e.target as Element).matches('input')) e.preventDefault();
  }
}
