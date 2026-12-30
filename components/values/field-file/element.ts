/**
 * Binding of the file field: one file, shown as a chip in the field, chosen with the button after
 * it or dropped onto the field. The anatomy of every field (CMP-fields-share-anatomy): an optional
 * icon before the value, the clear button and the button that chooses after it. The native file
 * input opens the choice of the system and stays hidden. The entry of the installed design draws
 * it, with its icons `choose`, `file` and `clear` in a box of 24 × 24; without one, it renders
 * headless.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { FieldFileBehavior, formatSize, type FieldFileConfig, type Reaction } from './behavior';
import { FieldElement } from '../../shared/control-element';
import { clearButton, leading, sides, trailing } from '../../shared/field-parts';
import type { AriaTarget } from '../../shared/aria';
import { fieldFileHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

export abstract class FieldFileElement extends FieldElement {
  protected static readonly component = 'field-file';
  declare protected readonly designIcon: DesignIcon<'field-file'>;
  /** Without a design: the headless file field. An entry of the installed design replaces it. */
  static styles = fieldFileHeadless;
  /** The variant headless; a design gives its own (DSGN-designs-share-one-interface §3). */
  protected static readonly defaults = { variant: 'outlined' };
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    accept: {},
    maxSize: { type: Number, attribute: 'max-size' },
    file: { attribute: false },
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
  /** Extensions and types, as with a native file input, for example ".pdf, image/*". */
  declare accept: string;
  /** Largest size of the file in bytes. 0: no limit. */
  declare maxSize: number;
  /** The chosen file. null: none. */
  declare file: File | null;

  protected behavior = new FieldFileBehavior<File>((reaction) => this.react(reaction));
  /**
   * Something is dragged over the field. Counts entering and leaving, which also fire for the
   * elements inside.
   */
  private dragging = 0;

  constructor() {
    super();
    this.accept = '';
    this.maxSize = 0;
    this.file = null;
    // Only fires here when the focus leaves the whole field.
    this.addEventListener('focusout', () => this.behavior.commit());
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    if (this.file !== this.behavior.file) this.file = this.behavior.file;
    this.requestUpdate();
    this.emit(reaction);
  }

  /** Properties to behavior. */
  protected push() {
    const s = this.behavior.state;
    const config: Partial<FieldFileConfig<File>> = {
      accept: this.accept, maxSize: this.maxSize || 0, locale: this.texts.lang, required: this.required, disabled: this.disabled, customError: this.error,
    };
    const changed = (Object.keys(config) as (keyof FieldFileConfig)[]).some((key) => s[key] !== config[key]);
    if (changed || this.behavior.file !== this.file) this.behavior.configure({ ...config, files: this.file ? [this.file] : [] });
  }

  willUpdate() { this.push(); }

  protected formState() {
    this.submit(this.file);
    this.validate(this.disabled ? '' : this.texts.problem(this.behavior.problem), this.find('button'));
  }

  formResetCallback() { this.behavior.reset(); }

  protected find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part~="${name}"]`)!; }

  /**
   * Whether the field offers to remove its file: with a file, and when it is not required
   * (CMP-fields-share-anatomy).
   */
  protected get clearable() { return !this.required && this.behavior.canClear; }

  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('#button'), named: !!this.label, nameSuffix: ['button'] }];
  }

  render() {
    const { error, locale } = this.behavior.state, file = this.behavior.file, m = this.texts.messages;
    const buttons = [
      ...(this.clearable ? [clearButton(m.clear, this.designIcon('clear'), () => this.onClear())] : []),
      // Announced as the label of the field and what the button does, described by the chosen file.
      html`<button part="button" id="button" type="button" aria-label=${m.chooseFile} data-tooltip=${m.chooseFile} aria-labelledby="label button" aria-describedby="value support"
        ?disabled=${this.disabled} @click=${this.choose}><svg part="icon" viewBox="0 0 24 24" aria-hidden="true">${this.designIcon('choose')}</svg></button>`,
    ];
    const side = sides(this, buttons.length);
    return html`
      <div part="field" class="${error ? 'error' : ''} ${file ? 'populated' : ''} ${this.dragging ? 'dragging' : ''} ${side.classes}" style=${side.style}
        @dragenter=${this.onDrag} @dragover=${this.onDrag} @dragleave=${this.onLeave} @drop=${this.onDrop}>
        ${leading(this, () => this.requestUpdate())}
        <span part="input" id="value" class="control" @click=${this.choose}>${file ? html`<span part="chip" title=${formatSize(file.size, locale)}><svg
          part="file-icon" viewBox="0 0 24 24" aria-hidden="true">${this.designIcon('file')}</svg><span part="chip-label">${file.name}</span></span>` : nothing}</span>
        ${trailing(buttons, this.tooltip)}
        <span part="label" id="label">${this.labelContent}</span>
      </div>
      <input id="native" type="file" hidden tabindex="-1" accept=${this.accept} ?disabled=${this.disabled}
        @change=${this.onPicked} @input=${(e: Event) => e.stopPropagation()} @cancel=${(e: Event) => e.stopPropagation()}>
      ${this.supportText(error, this.required)}`;
  }

  /** Opens the choice of files of the system. */
  private choose() {
    if (this.disabled) return;
    this.push();
    this.renderRoot.querySelector<HTMLInputElement>('#native')!.click();
  }

  /** The focus goes to the button, the clear button is gone. */
  protected onClear() {
    this.find('button').focus();
    this.push();
    this.behavior.clear();
  }

  private onPicked(e: Event) {
    e.stopPropagation();
    const input = e.target as HTMLInputElement;
    this.push();
    this.behavior.add([...(input.files ?? [])]);
    // The same file can be chosen again after it was removed.
    input.value = '';
  }

  private carries(e: DragEvent) { return !this.disabled && !!e.dataTransfer?.types.includes('Files'); }

  private onDrag(e: DragEvent) {
    if (!this.carries(e)) return;
    e.preventDefault();
    e.dataTransfer!.dropEffect = 'copy';
    if (e.type !== 'dragenter') return;
    this.dragging++;
    this.requestUpdate();
  }

  private onLeave(e: DragEvent) {
    if (!this.carries(e)) return;
    this.dragging = Math.max(0, this.dragging - 1);
    this.requestUpdate();
  }

  private onDrop(e: DragEvent) {
    if (!this.carries(e)) return;
    e.preventDefault();
    this.dragging = 0;
    this.push();
    this.behavior.add([...e.dataTransfer!.files]);
    this.find('button').focus();
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'field-file': { defaults: 'variant'; icons: 'choose' | 'file' | 'clear' };
  }
}
