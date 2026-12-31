/**
 * Binding of the theme editor: properties, events, ARIA and the markup that carries them. The entry
 * of the installed design draws it; without one, it renders headless, with a scheme of one palette,
 * accent: it sets `--h5-accent` on the target, for the page's own CSS, as no headless component has
 * colors of its own.
 * Icons of the design by their meaning: reset gives a palette the colors of the theme again, image
 * chooses colors from an image, check marks the suggestion in use. Options: scheme, the palettes
 * and roles of the design from its specification; field, the look of the color fields, as
 * `{ variant }`; buttons, those of reset all and image, as `{ resetAll: { variant }, … }`, the
 * shape of the pickers' option.
 */
import { LitElement, html, nothing, type PropertyDeclarations } from 'lit';
import { ThemeEditorBehavior, type Reaction, type ThemeScheme } from './behavior';
import { tonalPalette, tone } from '../../shared/tones';
import { imageColors } from '../../shared/image-colors';
import { Texts } from '../../shared/texts';
import { FacetElement } from '../../shared/facet-element';
import type { AriaTarget } from '../../shared/aria';
import { iconOr } from '../../shared/icon';
import { themeEditorHeadless } from './frame';
import type { DesignIcon, DesignOption } from '../../shared/design';

/**
 * The look of a field or button of the editor: the variant of h5-field-color or h5-button, its own
 * where none.
 */
export interface ThemeEditorLook { variant?: string }
/** The looks of the buttons of the editor. */
export interface ThemeEditorButtons { resetAll?: ThemeEditorLook; image?: ThemeEditorLook }

/** The scheme without a design: one palette, accent, which the source color derives. */
const HEADLESS_SCHEME: ThemeScheme = { prefix: '--h5-', palettes: { accent: { key: 'accent', derive: {} } }, roles: { accent: ['accent', 40, 80] } };

/** Tone of the color that stands for a palette without an own color. */
const KEY_TONE = 40;
/** Width and height in pixels to which an image is reduced before its colors are counted. */
const IMAGE_SIZE = 128;

/** What the color field of a palette is drawn from. */
export interface PaletteField {
  /** field for a palette, source for the source color. */
  part: 'field' | 'source';
  name: string;
  label: string;
  value: string;
  supporting: string;
  disabled: boolean;
  /** Pass on the events input and change of the field. */
  onInput: (e: Event) => void;
  onChange: (e: Event) => void;
}
/** What a button of the editor is drawn from. */
export interface EditorButton { label: string; disabled: boolean; onClick: () => void }

const same = (a: Record<string, string>, b: Record<string, string>) =>
  Object.keys(a).length === Object.keys(b).length && Object.entries(a).every(([k, v]) => b[k] === v);

/**
 * Lets people put together their own theme: one color per tonal palette of the design, the color
 * roles follow with their tones. Material has eight palettes, Compact and Carbon five. A palette
 * without an own color keeps the colors of the theme, also of a preset (DSGN-themes-from-palettes).
 * The colors apply at once to target, the root of the page by default. value holds them for
 * storage, css as a file.
 */
export abstract class ThemeEditorElement extends FacetElement {
  protected static readonly component = 'theme-editor';
  declare protected readonly designIcon: DesignIcon<'theme-editor'>;
  declare protected readonly option: DesignOption<'theme-editor'>;
  /** Without a design: the headless theme editor. An entry of the installed design replaces it. */
  static styles = themeEditorHeadless;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    label: {},
    value: { attribute: false },
    target: { attribute: false },
    disabled: { type: Boolean, reflect: true },
  };
  /** Name of the editor, shown above it. Without it, the editor needs an aria-label. */
  declare label: string;
  /**
   * Own colors by palette, #rrggbb, for example { primary: '#006a6a' }. Palettes without one keep
   * the colors of the theme.
   */
  declare value: Record<string, string>;
  /**
   * Element whose color roles change, by default the root of the page. null: changes nothing, see
   * css.
   */
  declare target: HTMLElement | null | undefined;
  declare disabled: boolean;

  /** Palettes and roles of the design, from its specification (test/theme-editor.test.ts). */
  private get scheme(): ThemeScheme { return this.option('scheme', HEADLESS_SCHEME); }

  private get field() { return this.option('field', {}); }

  private get buttons() { return this.option('buttons', {}); }

  /** The color field of one palette, which passes on its events input and change. */
  private colorField(f: PaletteField) {
    return html`<h5-field-color part=${f.part} variant=${this.field.variant ?? nothing} label=${f.label} supporting=${f.supporting} .value=${f.value}
      ?disabled=${f.disabled} @input=${f.onInput} @change=${f.onChange}></h5-field-color>`;
  }

  /** The button that gives a palette the colors of the theme again, named by its aria-label. */
  private resetButton(b: EditorButton) {
    return html`<h5-icon-button part="reset" aria-label=${b.label} ?disabled=${b.disabled} @click=${b.onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true">${iconOr(this.designIcon('reset'), '↺')}</svg>
    </h5-icon-button>`;
  }

  /** The button that resets all palettes. */
  private resetAllButton(b: EditorButton) {
    return html`<h5-button part="reset-all" variant=${this.buttons.resetAll?.variant ?? nothing} ?disabled=${b.disabled} @click=${b.onClick}>${b.label}</h5-button>`;
  }

  /**
   * The button that chooses an image to take colors from, with the icon of the design if it has
   * one.
   */
  private imageButton(b: EditorButton) {
    const icon = this.designIcon('image');
    return html`<h5-button part="image" variant=${this.buttons.image?.variant ?? nothing} ?disabled=${b.disabled} @click=${b.onClick}>
      ${icon === nothing ? nothing : html`<svg slot="icon" viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>`}${b.label}
    </h5-button>`;
  }

  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);
  protected behavior = new ThemeEditorBehavior((reaction) => this.react(reaction));
  /** value as the behavior last gave it. A different one was set by the application. */
  private given: Record<string, string> = {};
  /** Custom properties that are set on the target. */
  private applied = new Map<HTMLElement, Set<string>>();
  /** Colors of the theme file that stand for the palettes without own colors. */
  private themeColors: Record<string, string> = {};
  private canvas?: CanvasRenderingContext2D | null;
  /** Announces the result of reading an image. */
  private status = '';
  /**
   * Reads the colors again when the page chooses another preset or theme on its root
   * (DSGN-themes-from-palettes).
   */
  private themeWatch = new MutationObserver(() => this.readTheme());

  constructor() {
    super();
    this.label = '';
    this.value = {};
    this.disabled = false;
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.target === undefined) this.target = document.documentElement;
    // A preset is an attribute on the root, the theme of a page often a class there. Own colors are
    // inline styles: not watched.
    this.themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-h5-theme', 'class'] });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.themeWatch.disconnect();
  }

  /**
   * CSS to load after the theme file, with the roles of the own colors only. Empty without own
   * colors.
   */
  get css(): string { this.push(); return this.behavior.css; }

  /**
   * Reads the colors of the theme again. A preset chosen by data-h5-theme or a class on the root is
   * read by itself; call it after the application loaded or replaced a theme file.
   */
  refresh() { this.readTheme(); }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    this.value = this.given = { ...this.behavior.state.colors };
    this.requestUpdate();
    this.emit(reaction);
  }

  /** Properties to behavior. */
  private push() {
    const s = this.behavior.state;
    if (s.scheme !== this.scheme || s.disabled !== this.disabled || !same(this.value, this.given)) {
      this.behavior.configure({ scheme: this.scheme, disabled: this.disabled, colors: this.value });
    }
  }

  willUpdate() { this.push(); }

  updated() {
    super.updated();
    this.apply();
    this.readTheme();
  }

  /** Sets the roles of the own colors on the target and removes those that have none any more. */
  private apply() {
    const declarations = this.behavior.declarations;
    for (const [element, names] of this.applied) {
      for (const name of names) if (element !== this.target || !(name in declarations)) element.style.removeProperty(name);
    }
    this.applied.clear();
    if (!this.target) return;
    for (const [name, value] of Object.entries(declarations)) this.target.style.setProperty(name, value);
    this.applied.set(this.target, new Set(Object.keys(declarations)));
  }

  /** Light colors of the key roles, as the page shows them. Updates if they changed. */
  private readTheme() {
    const probe = this.renderRoot.querySelector<HTMLElement>('[part="probe"]');
    if (!probe) return;
    this.canvas ??= document.createElement('canvas').getContext('2d');
    // The light colors stand for a palette, whatever mode the page shows.
    probe.style.colorScheme = 'light';
    // Own colors are on the page as well, they would replace those of the theme.
    const colors: Record<string, string> = { ...this.themeColors };
    for (const [name, { key }] of Object.entries(this.scheme.palettes)) {
      if (this.behavior.own(name) && this.target) continue;
      probe.style.color = `var(${this.scheme.prefix}${key})`;
      const value = getComputedStyle(probe).color;
      if (!this.canvas) continue;
      // The canvas writes every opaque color as #rrggbb.
      this.canvas.fillStyle = '#000000';
      this.canvas.fillStyle = value;
      colors[name] = String(this.canvas.fillStyle);
    }
    if (same(colors, this.themeColors)) return;
    this.themeColors = colors;
    this.requestUpdate();
  }

  /** Name of a palette in the language of the page. */
  protected paletteLabel(name: string): string {
    return this.texts.messages.palettes[name] ?? name.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
  }

  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('[part="palettes"]'), named: !!this.label }];
  }

  render() {
    const m = this.texts.messages, { disabled } = this, b = this.behavior;
    return html`
      <div part="label" id="label">${this.label}</div>
      <div part="palettes" role="group" aria-labelledby=${this.label ? 'label' : nothing}>
        ${b.derived.length ? this.sourceRow() : nothing}
        ${b.palettes.map((name) => this.row(name))}
      </div>
      <div part="actions">${this.resetAllButton({ label: m.resetColors, disabled: disabled || !Object.keys(b.state.colors).length, onClick: () => this.act(() => b.reset()) })}</div>
      <span part="probe" hidden></span>`;
  }

  /** Tonal palette that a palette shows: of its own color, or of the color of the theme. */
  private shown(name: string) {
    const theme = this.themeColors[name];
    return this.behavior.palette(name) ?? (theme ? tonalPalette(theme, this.scheme.palettes[name]?.maxChroma) : undefined);
  }

  /** Color in the field of a palette. */
  private fieldValue(name: string) {
    const palette = this.shown(name);
    return this.behavior.state.colors[name] ?? (palette ? palette(KEY_TONE) : '#000000');
  }

  /** Source color, an image and the colors of the image, from which the palettes are derived. */
  private sourceRow() {
    const b = this.behavior, m = this.texts.messages, { source, suggestions } = b.state;
    const pass = (done: boolean) => (e: Event) => {
      e.stopPropagation();
      this.act(() => b.derive((e.target as HTMLInputElement).value, done));
    };
    return html`<div part="derive">
      ${this.colorField({ part: 'source', name: 'source', label: m.sourceColor, value: source ?? this.fieldValue(b.derived[0]!),
        supporting: m.sourceSupporting, disabled: this.disabled, onInput: pass(false), onChange: pass(true) })}
      ${this.imageButton({ label: m.fromImage, disabled: this.disabled, onClick: () => this.renderRoot.querySelector<HTMLInputElement>('[part="file"]')?.click() })}
      <input part="file" type="file" accept="image/*" hidden tabindex="-1" aria-hidden="true" @change=${this.onImage}>
      ${suggestions.length ? html`<div part="suggestions" role="group" aria-label=${m.imageColors}>${suggestions.map((color) => html`
        <button part="suggestion" type="button" aria-pressed=${String(color === source)} aria-label=${color} title=${color}
          ?disabled=${this.disabled} style=${`background:${color};color:${tone(color) > 60 ? '#000' : '#fff'}`}
          @click=${() => this.act(() => b.derive(color, true))}>
          <svg viewBox="0 0 24 24" aria-hidden="true">${iconOr(this.designIcon('check'), '✓')}</svg>
        </button>`)}</div>` : nothing}
      <div part="status" role="status">${this.status}</div>
    </div>`;
  }

  /** Counts the colors of the chosen image and offers the best of them as source colors. */
  private onImage = async (e: Event) => {
    const input = e.target as HTMLInputElement, file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const m = this.texts.messages;
    try {
      const bitmap = await createImageBitmap(file, { resizeWidth: IMAGE_SIZE, resizeHeight: IMAGE_SIZE, resizeQuality: 'medium' });
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = IMAGE_SIZE;
      const context = canvas.getContext('2d', { willReadFrequently: true })!;
      context.drawImage(bitmap, 0, 0);
      bitmap.close();
      const colors = imageColors(context.getImageData(0, 0, IMAGE_SIZE, IMAGE_SIZE).data);
      this.status = colors.length ? m.imageColorsFound(colors.length) : m.imageFailed;
      this.act(() => this.behavior.suggest(colors));
    } catch {
      this.status = m.imageFailed;
      this.requestUpdate();
    }
  };

  private row(name: string) {
    const b = this.behavior, own = b.own(name), label = this.paletteLabel(name), m = this.texts.messages;
    const palette = this.shown(name);
    const pass = (done: boolean) => (e: Event) => {
      e.stopPropagation();
      this.act(() => b.choose(name, (e.target as HTMLInputElement).value, done));
    };
    // The tones first, the field beside them: every row is as high as its field.
    return html`<div part="palette" data-palette=${name}>
      <div part="tones" aria-hidden="true">${b.steps.map((step) => html`<span part="tone" title=${String(step)}
        style=${palette ? `background:${palette(b.tone(step))}` : nothing}></span>`)}</div>
      ${this.colorField({ part: 'field', name, label, value: this.fieldValue(name), supporting: own ? m.ownColor : m.themeColor, disabled: this.disabled, onInput: pass(false), onChange: pass(true) })}
      ${this.resetButton({ label: m.resetColor(label), disabled: this.disabled || !own, onClick: () => this.act(() => b.reset(name)) })}
    </div>`;
  }

  /** Runs an action with the current properties, even if they were set just before. */
  private act(action: () => void) {
    this.push();
    action();
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'theme-editor': { icons: 'reset' | 'image' | 'check'; options: { scheme: ThemeScheme; field: ThemeEditorLook; buttons: ThemeEditorButtons } };
  }
}
