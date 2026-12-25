/** Binding of the file field: properties, events, form, drag and drop, ARIA and the markup that carries them. A renderer adds the look. */
import { LitElement, html, type PropertyDeclarations, type SVGTemplateResult } from 'lit';
import { FileFieldBehavior, formatSize, type FileFieldConfig, type Reaction } from './behavior';
import { Texts } from '../shared/texts';

/** Icons of the design, in a box of 24 × 24. upload: in the area for dropping, file: before every chosen file, remove: on its button. */
export interface FileFieldIcons { upload: SVGTemplateResult; file: SVGTemplateResult; remove: SVGTemplateResult }

const same = (a: readonly File[], b: readonly File[]) => a.length === b.length && a.every((f, i) => f === b[i]);

/** Files chosen with a button or dropped onto the field. The native file input opens the choice of the system and stays hidden. */
export abstract class FileFieldElement extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    label: {},
    supporting: {},
    error: {},
    accept: {},
    multiple: { type: Boolean },
    maxSize: { type: Number, attribute: 'max-size' },
    files: { attribute: false },
    required: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
  };
  declare label: string;
  declare supporting: string;
  /** Own error message. Shown immediately, makes the field invalid until it is cleared. */
  declare error: string;
  /** Extensions and types, as with a native file input, for example ".pdf, image/*". */
  declare accept: string;
  declare multiple: boolean;
  /** Largest size of a file in bytes. 0: no limit. */
  declare maxSize: number;
  /** The chosen files. */
  declare files: File[];
  /** At least one file has to be chosen. */
  declare required: boolean;
  declare disabled: boolean;

  /** Icons of the design, see FileFieldIcons. */
  protected abstract readonly icons: FileFieldIcons;

  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);
  protected internals = this.attachInternals();
  protected behavior = new FileFieldBehavior<File>((reaction) => this.react(reaction));
  /** Something is dragged over the field. Counts entering and leaving, which also fire for the elements inside. */
  private dragging = 0;
  /** What gets the focus after the next update, after a file was removed. */
  private follow?: string;

  constructor() {
    super();
    this.label = '';
    this.supporting = '';
    this.error = '';
    this.accept = '';
    this.multiple = false;
    this.maxSize = 0;
    this.files = [];
    this.required = false;
    this.disabled = false;
    // Only fires here when the focus leaves the whole field.
    this.addEventListener('focusout', () => this.behavior.commit());
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    if (!same(this.files, this.behavior.state.files)) this.files = [...this.behavior.state.files];
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  }

  /** Properties to behavior. */
  private push() {
    const s = this.behavior.state;
    const config: Partial<FileFieldConfig<File>> = {
      accept: this.accept, multiple: this.multiple, maxSize: this.maxSize || 0, locale: this.texts.lang,
      required: this.required, disabled: this.disabled, customError: this.error,
    };
    const changed = (Object.keys(config) as (keyof FileFieldConfig)[]).some((key) => s[key] !== config[key]);
    if (changed || !same(s.files, this.files)) this.behavior.configure({ ...config, files: this.files });
  }

  willUpdate() { this.push(); }

  updated() {
    const name = this.getAttribute('name') ?? '';
    const data = new FormData();
    for (const file of this.files) data.append(name, file);
    this.internals.setFormValue(name && this.files.length ? data : null);
    const problem = this.disabled ? '' : this.texts.problem(this.behavior.problem);
    this.internals.setValidity(problem ? { customError: true } : {}, problem, this.find('button'));
    if (this.follow) this.renderRoot.querySelector<HTMLElement>(this.follow)?.focus();
    this.follow = undefined;
  }

  formResetCallback() { this.behavior.reset(); }

  protected find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part~="${name}"]`)!; }

  render() {
    const { error, files, locale } = this.behavior.state, m = this.texts.messages;
    const text = this.texts.problem(error) || this.supporting;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${this.dragging ? 'dragging' : ''}" role="group" aria-labelledby="label"
        @dragenter=${this.onDrag} @dragover=${this.onDrag} @dragleave=${this.onLeave} @drop=${this.onDrop}>
        <span part="label" id="label">${this.label}${this.required ? ' *' : ''}</span>
        <div part="zone" @click=${this.onZone}>
          <svg part="icon" viewBox="0 0 24 24" aria-hidden="true">${this.icons.upload}</svg>
          <button part="button" type="button" aria-describedby="label support" ?disabled=${this.disabled}
            @click=${this.choose}>${this.multiple ? m.chooseFiles : m.chooseFile}</button>
          <span part="hint">${this.multiple ? m.dropFiles : m.dropFile}</span>
        </div>
        <input part="input" type="file" hidden tabindex="-1" accept=${this.accept} ?multiple=${this.multiple} ?disabled=${this.disabled}
          @change=${this.onPicked} @input=${(e: Event) => e.stopPropagation()} @cancel=${(e: Event) => e.stopPropagation()}>
      </div>
      <ul part="files" aria-label=${m.chosenFiles} class=${files.length ? '' : 'empty'} ?hidden=${!files.length}>
        ${files.map((file, i) => html`<li part="file">
          <svg part="file-icon" viewBox="0 0 24 24" aria-hidden="true">${this.icons.file}</svg>
          <span part="name">${file.name}</span><span part="size">${formatSize(file.size, locale)}</span>
          <button part="remove" type="button" data-index=${i} aria-label=${m.remove(file.name)} ?disabled=${this.disabled} @click=${() => this.removeFile(i)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">${this.icons.remove}</svg></button>
        </li>`)}
      </ul>
      <div part="support" id="support" class="${error ? 'error' : ''} ${text ? '' : 'empty'}" aria-live="polite">${text}</div>`;
  }

  /** Opens the choice of files of the system. */
  private choose() {
    if (this.disabled) return;
    this.push();
    this.find('input').click();
  }

  /** A press anywhere in the area chooses as well. The button itself chooses with its own click. */
  private onZone(e: Event) {
    if (!(e.target as Element).closest('button')) this.choose();
  }

  private onPicked(e: Event) {
    e.stopPropagation();
    const input = e.target as HTMLInputElement;
    this.push();
    this.behavior.add([...(input.files ?? [])]);
    // The same file can be chosen again after it was removed.
    input.value = '';
  }

  /** Focus to the file after the removed one, or the one before it, or the button when there is none left. */
  private removeFile(index: number) {
    this.push();
    this.behavior.remove(index);
    const left = this.behavior.state.files.length;
    this.follow = left ? `[part="remove"][data-index="${Math.min(index, left - 1)}"]` : '[part="button"]';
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
