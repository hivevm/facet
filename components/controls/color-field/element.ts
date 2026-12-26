/** Binding of the color field: adds the swatch and the color picker to the common part of the fields. A renderer adds the look. */
import { html, nothing } from 'lit';
import { ColorFieldBehavior, type ColorFieldState } from './behavior';
import { ColorPickerView, type ColorPickerLook } from '../../shared/pickers/color-picker/view';
import { PickerFieldElement } from '../../shared/field-element';

export abstract class ColorFieldElement extends PickerFieldElement<ColorFieldState> {
  /** Color as #rrggbb. Empty: no color, or the text is not a color. */
  declare value: string;

  protected behavior = new ColorFieldBehavior((reaction) => this.react(reaction));
  /** Cancel and OK of the color picker. From the design. */
  protected abstract readonly colorPicker: ColorPickerLook;
  private picker = new ColorPickerView(this, this.texts, {
    change: (value) => { this.behavior.confirm(value); this.find('button').focus(); },
    cancel: () => { this.behavior.close(); this.find('button').focus(); },
  });

  protected get hint() { return this.behavior.hint; }
  /** Every opening begins anew at the color of the field; the focus goes to the first slider. */
  protected opened(panel: HTMLElement) {
    this.picker.open();
    this.updateComplete.then(() => panel.querySelector<HTMLElement>('[part="slider"]')!.focus());
  }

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
        ${this.picker.render({ value, disabled: this.disabled }, this.colorPicker)}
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

  /** A press beside the sliders and buttons must not take the focus away from the picker. */
  private keepFocus(e: Event) {
    if (!(e.target as Element).closest('input, button, h5-button')) e.preventDefault();
  }
}
