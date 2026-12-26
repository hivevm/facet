/**
 * Binding of the option list: properties, events, keyboard, ARIA and the markup that carries them. A renderer adds the look.
 *
 * The options are rendered in the light DOM of the list, not in a shadow root. So they lie in the same tree as the list:
 * in a field, in the shadow root of the field, where its input can name the active option with aria-activedescendant,
 * which cannot reach into another shadow root (ADR 011). The look comes from the renderer, added to the root the list is in,
 * with selectors that only reach into option lists.
 */
import { html, type CSSResultOrNative, type PropertyDeclarations, type LitElement } from 'lit';
import { OptionListBehavior, type OptionListConfig, type Reaction } from './behavior';
import { PickerElement } from '../../shared/picker-element';
import { observeOptions, readOptions, type Option } from '../../shared/options';
import { same } from '../../shared/facet-element';
import { reveal } from '../../shared/reveal';

let count = 0;

export abstract class OptionListElement extends PickerElement {
  static properties: PropertyDeclarations = {
    values: { attribute: false },
    multiple: { type: Boolean, reflect: true },
    options: { attribute: false },
    query: {},
    active: { type: Number, attribute: false },
    controlled: { type: Boolean, reflect: true },
    prefix: {},
  };
  /** Values of all chosen options, in their order. Setting value chooses only this one. */
  declare values: string[];
  /** Several options can be chosen. */
  declare multiple: boolean;
  /** The options. Without: from the <option> and <optgroup> children. */
  declare options: Option[] | null;
  /** Shows only options whose label contains it, without case and accents. */
  declare query: string;
  /** With controlled: the index of the option that the keyboard is on, or -1. */
  declare active: number;
  /**
   * Set by the field around the list, before it is connected. The focus stays in the field: it passes on the keys and the active option,
   * and chooses on a press. The list only shows them, and has no events.
   */
  declare controlled: boolean;
  /** Start of the ids of the options, followed by their index. */
  declare prefix: string;

  protected behavior = new OptionListBehavior((reaction) => this.react(reaction));
  private observer?: MutationObserver;
  private read: Option[] = [];

  constructor() {
    super();
    this.values = [];
    this.multiple = false;
    this.options = null;
    this.query = '';
    this.active = -1;
    this.controlled = false;
    this.prefix = `option-list-${++count}-`;
    this.addEventListener('keydown', this.onKey);
  }

  /** In the light DOM, see above. */
  protected createRenderRoot() { return this; }

  connectedCallback() {
    super.connectedCallback();
    this.internals.role = 'listbox';
    this.adopt();
    if (this.controlled) return;
    // The container, as in a field, which names it so.
    if (!this.hasAttribute('part')) this.setAttribute('part', 'list');
    if (this.options) return;
    const read = () => {
      const options = readOptions(this);
      if (same(options.map(key), this.read.map(key))) return;
      this.read = options;
      this.requestUpdate();
    };
    this.observer = observeOptions(this, read);
    read();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer?.disconnect();
  }

  /** The styles of the renderer, once in the root the list is in. */
  private adopt() {
    const root = this.getRootNode() as Document | ShadowRoot;
    if (!root.adoptedStyleSheets) return;
    const sheets = (this.constructor as typeof LitElement).elementStyles
      .map((s: CSSResultOrNative) => (s instanceof CSSStyleSheet ? s : s.styleSheet)).filter((s): s is CSSStyleSheet => !!s);
    const missing = sheets.filter((s) => !root.adoptedStyleSheets.includes(s));
    if (missing.length) root.adoptedStyleSheets = [...root.adoptedStyleSheets, ...missing];
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    const { value, values, active } = this.behavior.state;
    this.value = value;
    if (!same(this.values, values)) this.values = [...values];
    if (!this.controlled) this.active = active;
    this.requestUpdate();
    this.emit(reaction);
  }

  willUpdate() {
    const s = this.behavior.state;
    const config: Partial<OptionListConfig> = {
      options: this.options ?? this.read, multiple: this.multiple, query: this.query, disabled: this.disabled, controlled: this.controlled,
    };
    if (this.controlled) config.active = this.active;
    const changed = (Object.keys(config) as (keyof OptionListConfig)[]).some((key) => s[key] !== config[key]);
    if (this.value !== s.value) config.value = this.value;
    else if (!same(this.values, s.values)) config.values = this.values;
    else if (!changed) return;
    this.behavior.configure(config);
    // Values without an option of their own: none.
    const { value, values } = s;
    Object.assign(this, { value, values: same(this.values, values) ? this.values : [...values] });
  }

  updated() {
    this.internals.ariaMultiSelectable = String(this.multiple);
    this.internals.ariaDisabled = String(this.disabled);
    if (this.controlled) return;
    const { active } = this.behavior.state;
    this.tabIndex = this.disabled ? -1 : 0;
    // The focus stays on the list, the screen reader hears the active option.
    if (active >= 0) this.setAttribute('aria-activedescendant', this.prefix + active); else this.removeAttribute('aria-activedescendant');
    reveal(this, this.querySelector<HTMLElement>(`[id="${this.prefix}${active}"]`));
  }

  render() {
    const b = this.behavior, { options } = b.state, visible = b.visible;
    const groups = visible.map((i) => options[i]!.group).filter((g, i, all) => i === 0 || g !== all[i - 1]);
    let at = 0;
    return html`${groups.map((group) => {
      const items = [];
      while (at < visible.length && options[visible[at]!]!.group === group) items.push(this.item(options[visible[at]!]!, visible[at++]!));
      return group ? html`<div role="group" aria-label=${group}><div part="group" aria-hidden="true">${group}</div>${items}</div>` : items;
    })}`;
  }

  private item(option: Option, index: number) {
    return html`<div part="option" id="${this.prefix}${index}" role="option" class=${index === this.behavior.state.active ? 'active' : ''}
      aria-selected=${this.behavior.isSelected(index)} aria-disabled=${option.disabled}
      @click=${() => { if (!this.controlled) this.behavior.select(index); }}>${option.label}</div>`;
  }

  private onKey = (e: KeyboardEvent) => {
    if (this.controlled || e.isComposing || e.target !== this) return;
    const b = this.behavior;
    const keys: Record<string, () => void> = {
      ArrowDown: () => b.move(1), ArrowUp: () => b.move(-1), PageDown: () => b.move(10), PageUp: () => b.move(-10),
      Home: () => b.move(-Infinity), End: () => b.move(Infinity), Enter: () => b.select(), ' ': () => b.select(),
    };
    const typed = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key !== ' ' || b.searching());
    const action = typed ? () => b.search(e.key) : Object.hasOwn(keys, e.key) ? keys[e.key] : undefined;
    if (!action) return;
    action();
    e.preventDefault();
  };
}

const key = (o: Option) => [o.value, o.label, o.group, o.disabled].join('\n');
