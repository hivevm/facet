/** Binding of the tree: properties, events, form, keyboard, ARIA and the markup that carries them. A renderer adds the look. */
import { LitElement, html, nothing, type PropertyDeclarations, type SVGTemplateResult, type TemplateResult } from 'lit';
import { TreeBehavior, type Reaction, type TreeConfig, type TreeItem, type TreeNode } from './behavior';
import { reveal } from '../shared/reveal';
import { Texts } from '../shared/texts';

export type { TreeItem };

/** Icons of the design, in a box of 24 × 24. expand: on a collapsed node, collapse: on an expanded one, check: marks a selected node. */
export interface TreeIcons { expand: SVGTemplateResult; collapse: SVGTemplateResult; check: SVGTemplateResult }

const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((v, i) => v === b[i]);

/**
 * A tree of nodes that is always visible, to select one or, with multiple, several. The application gives the nodes as items.
 * Nodes with children can be expanded and collapsed.
 */
export abstract class TreeElement extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    label: {},
    supporting: {},
    error: {},
    items: { attribute: false },
    expanded: { attribute: false },
    value: {},
    values: { attribute: false },
    multiple: { type: Boolean, reflect: true },
    required: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
  };
  /** Name of the tree, shown above it. Without it, the tree needs an aria-label. */
  declare label: string;
  declare supporting: string;
  /** Own error message. Shown immediately, makes the tree invalid until it is cleared. */
  declare error: string;
  /** The nodes at the top, with their children. */
  declare items: TreeItem[];
  /** Values of the expanded nodes. */
  declare expanded: string[];
  /** Value of the first selected node. Setting it selects this node only. */
  declare value: string;
  /** Values of all selected nodes. */
  declare values: string[];
  /** Several nodes can be selected. */
  declare multiple: boolean;
  /** At least one node has to be selected. */
  declare required: boolean;
  declare disabled: boolean;

  /** Icons of the design, see TreeIcons. */
  protected abstract readonly icons: TreeIcons;

  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);
  protected internals = this.attachInternals();
  protected behavior = new TreeBehavior((reaction) => this.react(reaction));
  /** value as the behavior last gave it. A different one was set by the application. */
  private given = '';
  /** Initial selection, for a reset of the form. */
  private initial: string[] = [];
  private started = false;

  constructor() {
    super();
    this.label = '';
    this.supporting = '';
    this.error = '';
    this.items = [];
    this.expanded = [];
    this.value = '';
    this.values = [];
    this.multiple = false;
    this.required = false;
    this.disabled = false;
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    const { values, expanded } = this.behavior.state;
    if (!same(this.values, values)) this.values = [...values];
    if (!same(this.expanded, expanded)) this.expanded = [...expanded];
    this.value = this.given = this.behavior.value;
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  }

  /** Properties to behavior. A new value replaces the values. */
  private push() {
    if (this.value !== this.given) this.values = this.value ? [this.value] : [];
    const s = this.behavior.state;
    const config: Partial<TreeConfig> = { items: this.items, multiple: this.multiple, required: this.required, disabled: this.disabled, customError: this.error };
    const changed = (Object.keys(config) as (keyof TreeConfig)[]).some((key) => s[key] !== config[key]);
    if (changed || !same(s.values, this.values) || !same(s.expanded, this.expanded)) {
      this.behavior.configure({ ...config, values: this.values, expanded: this.expanded });
    }
  }

  willUpdate() {
    this.push();
    if (!this.started) this.initial = [...this.values];
    this.started = true;
  }

  updated() {
    const name = this.getAttribute('name') ?? '', data = new FormData();
    for (const value of this.values) data.append(name, value);
    this.internals.setFormValue(name && this.values.length ? data : null);
    const problem = this.disabled ? '' : this.texts.problem(this.behavior.problem);
    this.internals.setValidity(problem ? { customError: true } : {}, problem, this.find('tree'));
    reveal(this.find('tree'), this.renderRoot.querySelector<HTMLElement>(`#row-${this.behavior.state.active}`));
  }

  formResetCallback() { this.behavior.reset(this.initial); }

  private find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part="${name}"]`)!; }

  render() {
    const { error, active, options } = this.behavior.state;
    const text = this.texts.problem(error) || this.supporting;
    // Visible nodes by the index of their parent, -1 for the top.
    const children = new Map<number, number[]>();
    options.forEach((node, i) => children.set(node.parent, [...children.get(node.parent) ?? [], i]));
    const level = (parent: number): TemplateResult[] => (children.get(parent) ?? []).map((i) => this.node(options[i]!, i, level(i)));
    return html`
      <div part="label" id="label" class=${error ? 'error' : ''} @mousedown=${this.onLabel}>${this.label}${this.label && this.required ? ' *' : ''}</div>
      <div part="tree" class=${error ? 'error' : ''} role="tree" tabindex=${this.disabled ? -1 : 0}
        aria-labelledby=${this.label ? 'label' : nothing} aria-label=${this.label ? nothing : this.getAttribute('aria-label') ?? nothing}
        aria-describedby="support" aria-multiselectable=${this.multiple} aria-required=${this.required} aria-invalid=${!!error}
        aria-disabled=${this.disabled} aria-activedescendant=${active >= 0 ? `node-${active}` : nothing}
        @keydown=${this.onKey} @blur=${() => this.behavior.commit()}>${level(-1)}</div>
      <div part="support" id="support" class="${error ? 'error' : ''} ${text ? '' : 'empty'}" aria-live="polite">${text}</div>`;
  }

  private node(node: TreeNode, index: number, inside: TemplateResult[]) {
    const selected = this.behavior.checked(index);
    return html`<div role="treeitem" id="node-${index}" aria-labelledby="headline-${index}" aria-level=${node.level} aria-setsize=${node.size}
      aria-posinset=${node.position} aria-expanded=${node.branch ? node.expanded : nothing} aria-selected=${selected} aria-disabled=${node.disabled}>
      <div part="item" id="row-${index}" class=${index === this.behavior.state.active ? 'active' : ''} style="--level: ${node.level - 1}"
        @mousedown=${(e: Event) => e.preventDefault()} @click=${() => this.act(() => { this.find('tree').focus(); this.behavior.select(index); })}>
        <span part="toggle" class=${node.branch ? '' : 'leaf'} aria-hidden="true"
          @click=${(e: Event) => { e.stopPropagation(); this.act(() => { this.find('tree').focus(); this.behavior.toggle(index); }); }}>
          ${node.branch ? html`<svg viewBox="0 0 24 24">${node.expanded ? this.icons.collapse : this.icons.expand}</svg>` : nothing}</span>
        <span part="headline" id="headline-${index}">${this.content(node.item)}</span>
        <span part="mark" aria-hidden="true"><svg part="check" viewBox="0 0 24 24">${this.icons.check}</svg></span>
      </div>
      ${inside.length ? html`<div part="group" role="group">${inside}</div>` : nothing}
    </div>`;
  }

  /** What a node shows. Subclasses can add their own, for example an icon per node. Its name for screen readers is this content. */
  protected content(item: TreeItem): unknown { return item.label; }

  /** Runs an action with the current properties, even if they were set just before. */
  private act(action: () => void) {
    this.push();
    action();
  }

  /** A press on the label leads to the tree. */
  private onLabel(e: Event) {
    e.preventDefault();
    this.focus();
  }

  private onKey(e: KeyboardEvent) {
    if (e.isComposing) return;
    this.push();
    const b = this.behavior;
    const keys: Record<string, () => void> = {
      ArrowDown: () => b.move(1), ArrowUp: () => b.move(-1), ArrowRight: () => b.inward(), ArrowLeft: () => b.outward(),
      Home: () => b.move(-Infinity), End: () => b.move(Infinity), Enter: () => b.select(), ' ': () => b.select(), '*': () => b.expandSiblings(),
    };
    const typed = e.key.length === 1 && e.key !== '*' && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key !== ' ' || b.searching());
    const action = typed ? () => b.search(e.key) : Object.hasOwn(keys, e.key) ? keys[e.key] : undefined;
    if (!action) return;
    action();
    e.preventDefault();
    e.stopPropagation();
  }
}
