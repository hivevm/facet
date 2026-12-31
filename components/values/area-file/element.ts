/**
 * Binding of the file area: properties, events, form, drag and drop, ARIA and the markup that
 * carries them. The chosen files are chips in the area, above the button. The entry of the
 * installed design draws it, with its icons `upload` and `file` in a box of 24 × 24; without one,
 * it renders headless. Its tag registers h5-chip as well.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { AreaFileBehavior, formatSize, type AreaFileConfig, type Reaction } from './behavior';
import { FieldElement } from '../../shared/control-element';
import { same } from '../../shared/facet-element';
import type { AriaTarget } from '../../shared/aria';
import { areaFileHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

/**
 * Files chosen with a button or dropped onto the field. The native file input opens the choice of
 * the system and stays hidden.
 */
export abstract class AreaFileElement extends FieldElement {
  protected static readonly component = 'area-file';
  declare protected readonly designIcon: DesignIcon<'area-file'>;
  /** Without a design: the headless file area. An entry of the installed design replaces it. */
  static styles = areaFileHeadless;
  static properties: PropertyDeclarations = {
    accept: {},
    multiple: { type: Boolean },
    maxSize: { type: Number, attribute: 'max-size' },
    files: { attribute: false },
  };
  /** Extensions and types, as with a native file input, for example ".pdf, image/*". */
  declare accept: string;
  declare multiple: boolean;
  /** Largest size of a file in bytes. 0: no limit. */
  declare maxSize: number;
  /** The chosen files. */
  declare files: File[];

  protected behavior = new AreaFileBehavior<File>((reaction) => this.react(reaction));
  /**
   * Something is dragged over the field. Counts entering and leaving, which also fire for the
   * elements inside.
   */
  private dragging = 0;
  /** Index of the removed file, whose place gets the focus after the next update. -1: none. */
  private follow = -1;

  constructor() {
    super();
    this.accept = '';
    this.multiple = false;
    this.maxSize = 0;
    this.files = [];
    // Only fires here when the focus leaves the whole field.
    this.addEventListener('focusout', () => this.behavior.commit());
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    if (!same(this.files, this.behavior.state.files)) this.files = [...this.behavior.state.files];
    this.requestUpdate();
    this.emit(reaction);
  }

  /** Properties to behavior. */
  private push() {
    const s = this.behavior.state;
    const config: Partial<AreaFileConfig<File>> = {
      accept: this.accept, multiple: this.multiple, maxSize: this.maxSize || 0, locale: this.texts.lang,
      required: this.required, disabled: this.disabled, customError: this.error,
    };
    const changed = (Object.keys(config) as (keyof AreaFileConfig)[]).some((key) => s[key] !== config[key]);
    if (changed || !same(s.files, this.files)) this.behavior.configure({ ...config, files: this.files });
  }

  willUpdate() { this.push(); }

  protected formState() {
    this.submit(this.files);
    this.validate(this.disabled ? '' : this.texts.problem(this.behavior.problem), this.find('button'));
  }

  updated() {
    super.updated();
    if (this.follow < 0) return;
    // The next file, or the one before it, or the button when none is left.
    const chips = this.renderRoot.querySelectorAll<HTMLElement>('[part="file"]');
    (chips[Math.min(this.follow, chips.length - 1)] ?? this.find('button')).focus();
    this.follow = -1;
  }

  formResetCallback() { this.behavior.reset(); }

  protected find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part~="${name}"]`)!; }

  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('[part="field"]'), named: !!this.label }];
  }

  render() {
    const { error, files, locale } = this.behavior.state, m = this.texts.messages;
    // Without the icon of a design, the chips have none: an empty one would leave its room.
    const fileIcon = this.designIcon('file');
    return html`
      <div part="field" class="${error ? 'error' : ''} ${this.dragging ? 'dragging' : ''} ${files.length ? 'with-files' : ''}" role="group" aria-labelledby=${this.label ? 'label' : nothing}
        @dragenter=${this.onDrag} @dragover=${this.onDrag} @dragleave=${this.onLeave} @drop=${this.onDrop}>
        <span part="label" id="label">${this.labelContent}</span>
        <div part="zone" @click=${this.onZone}>
          <span part="files" role="group" aria-label=${m.chosenFiles} ?hidden=${!files.length}>${repeat(files, (file) => file, (file, i) => html`
            <h5-chip part="file" removable ?disabled=${this.disabled} @remove=${(e: Event) => this.removeFile(e, i)}>${fileIcon === nothing ? nothing : html`<svg slot="icon"
              part="file-icon" viewBox="0 0 24 24" aria-hidden="true">${fileIcon}</svg>`}<span part="name">${file.name}</span> <span part="size">${formatSize(file.size, locale)}</span></h5-chip>`)}</span>
          <svg part="icon" viewBox="0 0 24 24" aria-hidden="true" ?hidden=${files.length > 0}>${this.designIcon('upload')}</svg>
          <span part="choose">
            <button part="button" type="button" aria-describedby="label support" ?disabled=${this.disabled}
              @click=${this.choose}>${this.multiple ? m.chooseFiles : m.chooseFile}</button>
            <span part="hint">${this.multiple ? m.dropFiles : m.dropFile}</span>
          </span>
        </div>
        <input part="input" type="file" hidden tabindex="-1" accept=${this.accept} ?multiple=${this.multiple} ?disabled=${this.disabled}
          @change=${this.onPicked} @input=${(e: Event) => e.stopPropagation()} @cancel=${(e: Event) => e.stopPropagation()}>
      </div>
      ${this.supportText(error, false)}`;
  }

  /** Opens the choice of files of the system. */
  private choose() {
    if (this.disabled) return;
    this.push();
    this.find('input').click();
  }

  /**
   * A press anywhere in the area chooses as well. The button itself chooses with its own click, a
   * press on a file does nothing.
   */
  private onZone(e: Event) {
    if (!(e.target as Element).closest('button, h5-chip')) this.choose();
  }

  private onPicked(e: Event) {
    e.stopPropagation();
    const input = e.target as HTMLInputElement;
    this.push();
    this.behavior.add([...(input.files ?? [])]);
    // The same file can be chosen again after it was removed.
    input.value = '';
  }

  /**
   * The chip only asks to be removed, its event stays in the area. The focus goes to the next file,
   * see updated().
   */
  private removeFile(e: Event, index: number) {
    e.stopPropagation();
    this.push();
    this.behavior.remove(index);
    this.follow = index;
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
    'area-file': { icons: 'upload' | 'file' };
  }
}
