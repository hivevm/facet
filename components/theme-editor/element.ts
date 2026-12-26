/** Binding of the theme editor: properties, events, ARIA and the markup that carries them. A renderer adds the look and its fields. */
import { LitElement, html, nothing, type PropertyDeclarations, type SVGTemplateResult, type TemplateResult } from 'lit';
import { ThemeEditorBehavior, type Reaction, type ThemeScheme } from './behavior';
import { tonalPalette } from '../shared/tones';
import { Texts } from '../shared/texts';

/** Icons of the design, in a box of 24 × 24. reset: the colors of the theme again. */
export interface ThemeEditorIcons { reset: SVGTemplateResult }

/** Tones that are shown of a palette, from white to black. */
export const TONES = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0];
/** Tone of the color that stands for a palette without an own color. */
const KEY_TONE = 40;

/** What the renderer needs to draw the color field of a palette. */
export interface PaletteField {
  name: string;
  label: string;
  value: string;
  supporting: string;
  disabled: boolean;
  /** Pass on the events input and change of the field. */
  onInput: (e: Event) => void;
  onChange: (e: Event) => void;
}
/** What the renderer needs to draw a button. */
export interface EditorButton { label: string; disabled: boolean; onClick: () => void }

const same = (a: Record<string, string>, b: Record<string, string>) =>
  Object.keys(a).length === Object.keys(b).length && Object.entries(a).every(([k, v]) => b[k] === v);

/**
 * Lets people put together their own theme: one color per tonal palette of the design, the color roles follow with their tones.
 * Material has six palettes, compact three. A palette without an own color keeps the colors of the theme file.
 * The colors apply at once to target, the root of the page by default. value holds them for storage, css as a file.
 */
export abstract class ThemeEditorElement extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    label: {},
    value: { attribute: false },
    target: { attribute: false },
    disabled: { type: Boolean, reflect: true },
  };
  /** Name of the editor, shown above it. Without it, the editor needs an aria-label. */
  declare label: string;
  /** Own colors by palette, #rrggbb, for example { primary: '#006a6a' }. Palettes without one keep the colors of the theme. */
  declare value: Record<string, string>;
  /** Element whose color roles change, by default the root of the page. null: changes nothing, see css. */
  declare target: HTMLElement | null | undefined;
  declare disabled: boolean;

  /** Palettes and roles of the design, from its specification. */
  protected abstract readonly scheme: ThemeScheme;
  /** Icons of the design, see ThemeEditorIcons. */
  protected abstract readonly icons: ThemeEditorIcons;
  /** Color field of the design for one palette. Must pass on its events input and change. */
  protected abstract colorField(field: PaletteField): TemplateResult;
  /** Button that gives a palette the colors of the theme again, with part="reset" and its label as aria-label. */
  protected abstract resetButton(button: EditorButton): TemplateResult;
  /** Button that resets all palettes, with part="reset-all". */
  protected abstract resetAllButton(button: EditorButton): TemplateResult;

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

  constructor() {
    super();
    this.label = '';
    this.value = {};
    this.disabled = false;
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.target === undefined) this.target = document.documentElement;
  }

  /** CSS to load after the theme file, with the roles of the own colors only. Empty without own colors. */
  get css(): string { this.push(); return this.behavior.css; }

  /** Reads the colors of the theme again, after the application changed its theme file. */
  refresh() { this.readTheme(); }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    this.value = this.given = { ...this.behavior.state.colors };
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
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

  render() {
    const m = this.texts.messages, { disabled } = this, b = this.behavior;
    return html`
      <div part="label" id="label">${this.label}</div>
      <div part="palettes" role="group" aria-labelledby=${this.label ? 'label' : nothing}
        aria-label=${this.label ? nothing : this.getAttribute('aria-label') ?? nothing}>
        ${b.palettes.map((name) => this.row(name))}
      </div>
      <div part="actions">${this.resetAllButton({ label: m.resetColors, disabled: disabled || !Object.keys(b.state.colors).length, onClick: () => this.act(() => b.reset()) })}</div>
      <span part="probe" hidden></span>`;
  }

  private row(name: string) {
    const b = this.behavior, own = b.own(name), label = this.paletteLabel(name), m = this.texts.messages;
    const theme = this.themeColors[name];
    const palette = b.palette(name) ?? (theme ? tonalPalette(theme, this.scheme.palettes[name]?.maxChroma) : undefined);
    const value = b.state.colors[name] ?? (palette ? palette(KEY_TONE) : '#000000');
    const pass = (done: boolean) => (e: Event) => {
      e.stopPropagation();
      this.act(() => b.choose(name, (e.target as HTMLInputElement).value, done));
    };
    return html`<div part="palette" data-palette=${name}>
      ${this.colorField({ name, label, value, supporting: own ? m.ownColor : m.themeColor, disabled: this.disabled, onInput: pass(false), onChange: pass(true) })}
      <div part="tones" aria-hidden="true">${TONES.map((tone) => html`<span part="tone" title=${String(tone)}
        style=${palette ? `background:${palette(tone)}` : nothing}></span>`)}</div>
      ${this.resetButton({ label: m.resetColor(label), disabled: this.disabled || !own, onClick: () => this.act(() => b.reset(name)) })}
    </div>`;
  }

  /** Runs an action with the current properties, even if they were set just before. */
  private act(action: () => void) {
    this.push();
    action();
  }
}
