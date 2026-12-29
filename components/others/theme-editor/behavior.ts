/**
 * State, actions and reactions. Without Lit, without DOM. The colors of a tonal palette:
 * shared/tones.ts.
 */
import { derive, isHex, tonalPalette, type Derivation } from '../../shared/tones';

/** A tonal palette of a design. */
export interface PaletteSpec {
  /** Role whose color stands for the palette while it has no own color, see ThemeEditorElement. */
  key: string;
  /** Largest chroma, for the grays. Without it, the chroma of the chosen color. */
  maxChroma?: number;
  /**
   * How the palette follows a source color, see derive. Without it, the palette keeps its color, as
   * error does.
   */
  derive?: Derivation;
}

/**
 * The color scheme of a design: its palettes, and palette and tone of every color role in light and
 * dark, as in its theme file. Material has eight palettes, Compact and Carbon five. Comes from the
 * design specification.
 */
export interface ThemeScheme {
  /** Prefix of the custom properties of the roles, for example --md-sys-color-. */
  prefix: string;
  palettes: Record<string, PaletteSpec>;
  roles: Record<string, [palette: string, light: number, dark: number]>;
  /**
   * Tone of every step that the roles name, for designs that count the steps of their palettes in
   * another way. Carbon numbers them from 0 (white) to 100 (dark), as the IBM color palette does.
   * Without it, a step is a tone.
   */
  steps?: Record<string, number>;
}

export interface ThemeEditorState {
  scheme: ThemeScheme;
  /** Own colors by palette, #rrggbb. A palette without one keeps the colors of the theme. */
  colors: Record<string, string>;
  /**
   * Source color that the palettes were last derived from. Gone when the own colors are given or
   * reset.
   */
  source?: string;
  /** Colors of an image to choose a source from, the best first. */
  suggestions: string[];
  disabled: boolean;
}
export type Reaction = 'input' | 'change';
export type ThemeEditorConfig = Pick<ThemeEditorState, 'scheme' | 'colors' | 'disabled'>;

const EMPTY: ThemeScheme = { prefix: '', palettes: {}, roles: {} };
const same = (a: Record<string, string>, b: Record<string, string>) =>
  Object.keys(a).length === Object.keys(b).length && Object.entries(a).every(([k, v]) => b[k] === v);

export class ThemeEditorBehavior {
  state: ThemeEditorState = { scheme: EMPTY, colors: {}, suggestions: [], disabled: false };
  /** Own colors when the last change was reported. */
  private reported: Record<string, string> = {};

  constructor(private notify: (reaction?: Reaction) => void = () => {}) {}

  configure(patch: Partial<ThemeEditorConfig>) {
    const before = this.state.colors;
    Object.assign(this.state, patch);
    this.state.colors = this.fit(this.state.colors);
    // Colors from elsewhere were not derived from the source.
    if (!same(before, this.state.colors)) this.state.source = undefined;
    this.reported = { ...this.state.colors };
    this.notify();
  }

  /** Names of the palettes, in the order of the design. */
  get palettes(): string[] { return Object.keys(this.state.scheme.palettes); }

  /** Whether a palette has an own color. */
  own(palette: string): boolean { return Object.hasOwn(this.state.colors, palette); }

  /**
   * Gives a palette an own color. done: the choice is completed, for example when the color panel
   * closes. Reports input when the color changes, change when it is done and differs from the last
   * change.
   */
  choose(palette: string, color: string, done = false) {
    if (this.state.disabled || !Object.hasOwn(this.state.scheme.palettes, palette) || !isHex(color)) return;
    const value = color.toLowerCase();
    if (this.state.colors[palette] !== value) {
      this.state.colors = { ...this.state.colors, [palette]: value };
      // The palettes do not follow the source any more.
      if (this.state.scheme.palettes[palette]!.derive) this.state.source = undefined;
      this.notify('input');
    }
    if (done) this.commit();
  }

  /** Palettes that follow a source color, in the order of the design. */
  get derived(): string[] { return this.palettes.filter((name) => this.state.scheme.palettes[name]!.derive); }

  /**
   * Derives the colors of all palettes with a rule from one source color, as Material does from its
   * source color. The other palettes keep their colors. Reports as choose does.
   */
  derive(source: string, done = false) {
    if (this.state.disabled || !isHex(source)) return;
    const value = source.toLowerCase();
    const colors = { ...this.state.colors };
    for (const name of this.derived) colors[name] = derive(value, this.state.scheme.palettes[name]!.derive!);
    this.state.source = value;
    if (!same(colors, this.state.colors)) {
      this.state.colors = colors;
      this.notify('input');
    } else this.notify();
    if (done) this.commit();
  }

  /** Offers the colors of an image as source colors and derives the palettes from the best one. */
  suggest(colors: string[]) {
    if (this.state.disabled) return;
    this.state.suggestions = colors.filter(isHex).map((c) => c.toLowerCase());
    if (this.state.suggestions.length) this.derive(this.state.suggestions[0]!, true);
    else this.notify();
  }

  /** The palette takes the colors of the theme again. Without a palette: all of them. */
  reset(palette?: string) {
    if (this.state.disabled) return;
    const colors = palette === undefined ? {} : Object.fromEntries(Object.entries(this.state.colors).filter(([name]) => name !== palette));
    if (palette === undefined) this.state.source = undefined;
    if (same(colors, this.state.colors)) return this.notify();
    this.state.colors = colors;
    this.notify('input');
    this.commit();
  }

  /** Reports change if the own colors differ from the last change. */
  commit() {
    if (same(this.state.colors, this.reported)) return;
    this.reported = { ...this.state.colors };
    this.notify('change');
  }

  /** Steps of the palettes, from light to dark: tones from 100 to 0, or those of the scheme. */
  get steps(): number[] {
    const { steps } = this.state.scheme;
    return steps ? Object.keys(steps).map(Number).sort((a, b) => steps[a]! > steps[b]! ? -1 : 1) : [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0];
  }

  /** Tone of a step of the scheme. */
  tone(step: number): number { return this.state.scheme.steps?.[step] ?? step; }

  /** Tonal palette of an own color, undefined without one. */
  palette(palette: string): ((tone: number) => string) | undefined {
    const color = this.state.colors[palette];
    return color ? tonalPalette(color, this.state.scheme.palettes[palette]?.maxChroma) : undefined;
  }

  /**
   * Role to [light, dark], for the roles of the palettes with an own color. The others keep the
   * colors of the theme.
   */
  get roles(): Record<string, [light: string, dark: string]> {
    const palettes = new Map(this.palettes.map((name) => [name, this.palette(name)]));
    return Object.fromEntries(Object.entries(this.state.scheme.roles).flatMap(([role, [name, light, dark]]) => {
      const palette = palettes.get(name);
      return palette ? [[role, [palette(this.tone(light)), palette(this.tone(dark))] as [string, string]]] : [];
    }));
  }

  /**
   * Custom properties of the roles with an own color, as in a theme file. light-dark() picks the
   * color of the mode.
   */
  get declarations(): Record<string, string> {
    return Object.fromEntries(Object.entries(this.roles).map(([role, [light, dark]]) =>
      [`${this.state.scheme.prefix}${role}`, light === dark ? light : `light-dark(${light}, ${dark})`]));
  }

  /**
   * CSS to load after the theme file: changes the roles of the own colors only. Empty without own
   * colors.
   */
  get css(): string {
    const lines = Object.entries(this.declarations).map(([name, value]) => `  ${name}: ${value};`);
    if (!lines.length) return '';
    const own = Object.entries(this.state.colors).map(([name, color]) => `${name} ${color}`).join(', ');
    return `/* Own colors: ${own} */\n:root {\n${lines.join('\n')}\n}\n`;
  }

  /** Own colors of known palettes only, as #rrggbb in lowercase. */
  private fit(colors: Record<string, string>): Record<string, string> {
    return Object.fromEntries(Object.entries(colors ?? {})
      .filter(([name, color]) => Object.hasOwn(this.state.scheme.palettes, name) && isHex(color))
      .map(([name, color]) => [name, color.toLowerCase()]));
  }
}
