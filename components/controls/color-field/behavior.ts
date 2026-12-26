/** State, actions and reactions. Without Lit, without DOM. A field whose value is a color, see shared/field.ts. Its picker: shared/pickers/color-picker/behavior.ts. */
import { FieldBehavior, type FieldConfig, type FieldState, type Reaction } from '../../shared/field';
import { parseHex } from '../../shared/pickers/color-picker/behavior';

export type { Reaction };
export { parseHex, toHex, toHsv, type Hsv } from '../../shared/pickers/color-picker/behavior';

export interface ColorFieldState extends FieldState {
  /** Color as #rrggbb. Empty: none, or the text is not a color. */
  value: string;
  open: boolean;
}
export type ColorFieldConfig = FieldConfig;
export const BLACK = '#000000';

export class ColorFieldBehavior extends FieldBehavior<ColorFieldState> {
  constructor(notify?: (reaction?: Reaction) => void) {
    super({
      value: '', text: '', open: false, locale: 'en', required: false, disabled: false, touched: false, customError: '', error: null,
    }, notify);
  }

  configure(patch: Partial<ColorFieldConfig>) {
    super.configure(patch);
    if (this.state.disabled) this.close();
  }

  /** A color from the picker. */
  choose(value: string) {
    if (!this.state.disabled) this.change(value, value);
  }

  /** OK in the picker: its color, completed, and the picker closes. */
  confirm(value: string) {
    if (this.state.disabled) return;
    this.choose(value);
    this.commit();
    this.close();
  }

  toggle() {
    if (!this.state.disabled) this.update({ open: !this.state.open });
  }
  close() { if (this.state.open) this.update({ open: false }); }

  reset(value: string) {
    this.close();
    super.reset(value);
  }

  /** Example of the format, for the problem format. */
  readonly hint = '#6750a4';

  protected parse(text: string) { return parseHex(text); }
  protected format(value: string) { return value; }
  protected normalize(value: string) { return parseHex(value) ?? ''; }
}
