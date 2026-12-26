/** State, actions and reactions. Without Lit, without DOM. A field whose value is a color; opening and closing: shared/picker.ts. Its picker: shared/pickers/color-picker/behavior.ts. */
import type { FieldConfig } from '../../shared/field';
import { PickerBehavior, type PickerFieldState, type Reaction } from '../../shared/picker';
import { parseHex } from '../../shared/pickers/color-picker/behavior';

export type { Reaction };
export { parseHex, toHex, toHsv, type Hsv } from '../../shared/pickers/color-picker/behavior';

export interface ColorFieldState extends PickerFieldState {
  /** Color as #rrggbb. Empty: none, or the text is not a color. */
  value: string;
}
export type ColorFieldConfig = FieldConfig;
export const BLACK = '#000000';

export class ColorFieldBehavior extends PickerBehavior<ColorFieldState> {
  constructor(notify?: (reaction?: Reaction) => void) {
    super({
      value: '', text: '', open: false, locale: 'en', required: false, disabled: false, touched: false, customError: '', error: null,
    }, notify);
  }

  configure(patch: Partial<ColorFieldConfig>) { super.configure(patch); }

  /** A color, without completing. */
  choose(value: string) {
    if (!this.state.disabled) this.change(value, value);
  }

  /** OK in the picker: its color, completed, and the picker closes. */
  confirm(value: string) { this.confirmChoice(value); }

  /** Example of the format, for the problem format. */
  readonly hint = '#6750a4';

  protected parse(text: string) { return parseHex(text); }
  protected format(value: string) { return value; }
  protected normalize(value: string) { return parseHex(value) ?? ''; }
  protected allowed(value: string) { return !!parseHex(value); }
}
