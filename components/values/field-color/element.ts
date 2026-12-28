/**
 * Binding of the color field: adds the swatch and the color picker to the common part of the fields
 * with a picker. A renderer adds the look.
 */
import { html, nothing } from 'lit';
import { FieldColorBehavior, type FieldColorState } from './behavior';
import { ColorPickerView, type ColorPickerLook } from '../../shared/pickers/color-picker/view';
import { PickerFieldElement, type InputAttributes } from '../../shared/field-element';

export abstract class FieldColorElement extends PickerFieldElement<FieldColorState> {
  /** Color as #rrggbb. Empty: no color, or the text is not a color. */
  declare value: string;

  protected behavior = new FieldColorBehavior((reaction) => this.react(reaction));
  /** Cancel and OK of the color picker. From the design. */
  protected abstract readonly colorPicker: ColorPickerLook;
  private picker = new ColorPickerView(this, this.texts, {
    change: (value) => { this.behavior.confirm(value); this.find('button').focus(); },
    cancel: () => { this.behavior.close(); this.find('button').focus(); },
  });

  protected get hint() { return this.behavior.hint; }
  protected get action() { return this.texts.messages.chooseColor; }

  protected inputAttributes(): InputAttributes { return { ...super.inputAttributes(), autocapitalize: 'off', maxlength: 7 }; }

  protected trigger() {
    const { value } = this.behavior.state;
    return html`<span part="swatch" class=${value ? '' : 'empty'} style=${value ? `background: ${value}` : nothing}></span>`;
  }

  /** Every opening begins anew at the color of the field; the focus goes to the first slider. */
  protected opened(panel: HTMLElement) {
    this.picker.open();
    this.updateComplete.then(() => panel.querySelector<HTMLElement>('[part="slider"]')!.focus());
  }

  protected popup() {
    const { value } = this.behavior.state, m = this.texts.messages;
    return html`<div part="panel" id="popup" role="dialog" aria-label=${this.label || m.color} popover="manual"
      @keydown=${this.onEscape} @mousedown=${this.keepFocus}>
      ${this.picker.render({ value, disabled: this.disabled }, this.colorPicker)}
    </div>`;
  }

  /** A press beside the sliders and buttons must not take the focus away from the picker. */
  private keepFocus(e: Event) {
    if (!(e.target as Element).closest('input, button, h5-button')) e.preventDefault();
  }
}
