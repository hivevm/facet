/**
 * Binding of the tree: properties, events, form, keyboard, ARIA and the markup that carries them.
 * The entry of the installed design draws it; without one, it renders headless. Icons of the design
 * by their meaning: expand on a collapsed node, collapse on an expanded one, check marks a selected
 * node.
 */
import { html, nothing, type PropertyDeclarations, type TemplateResult } from 'lit';
import { TreeBehavior, type Reaction, type TreeConfig, type TreeItem, type TreeNode } from './behavior';
import { reveal } from '../../shared/reveal';
import { ViewElement, same } from '../../shared/view-element';
import type { AriaTarget } from '../../shared/aria';
import { treeHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

export type { TreeItem };

/**
 * A tree of nodes that is always visible, to select one or, with multiple, several. The application
 * gives the nodes as items. Nodes with children can be expanded and collapsed.
 */
export abstract class TreeElement extends ViewElement {
  protected static readonly component = 'tree';
  declare protected readonly designIcon: DesignIcon<'tree'>;
  /** Without a design: the headless tree. An entry of the installed design replaces it. */
  static styles = treeHeadless;
  static formAssociated = true;
  static properties: PropertyDeclarations = {
    supporting: {},
    error: {},
    items: { attribute: false },
    expanded: { attribute: false },
    multiple: { type: Boolean, reflect: true },
    required: { type: Boolean },
  };
  declare supporting: string;
  /** Own error message. Shown immediately, makes the tree invalid until it is cleared. */
  declare error: string;
  /** The nodes at the top, with their children. */
  declare items: TreeItem[];
  /** Values of the expanded nodes. */
  declare expanded: string[];
  /** Several nodes can be selected. */
  declare multiple: boolean;
  /** At least one node has to be selected. */
  declare required: boolean;

  protected behavior = new TreeBehavior((reaction) => this.react(reaction));
  /** Initial selection, for a reset of the form. */
  private initial: string[] = [];
  private started = false;

  constructor() {
    super();
    this.supporting = '';
    this.error = '';
    this.items = [];
    this.expanded = [];
    this.multiple = false;
    this.required = false;
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    const { values, expanded } = this.behavior.state;
    if (!same(this.expanded, expanded)) this.expanded = [...expanded];
    this.showSelection(values, this.behavior.value);
    this.requestUpdate();
    this.emit(reaction);
  }

  /** Properties to behavior. A new value replaces the values. */
  private push() {
    this.takeValue();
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

  protected formState() {
    this.submit(this.values);
    this.validate(this.disabled ? '' : this.texts.problem(this.behavior.problem), this.find('tree'));
  }

  updated() {
    super.updated();
    reveal(this.find('tree'), this.renderRoot.querySelector<HTMLElement>(`#row-${this.behavior.state.active}`));
  }

  formResetCallback() { this.behavior.reset(this.initial); }

  private find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part="${name}"]`)!; }

  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('[part="tree"]'), named: !!this.label }];
  }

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
        aria-labelledby=${this.label ? 'label' : nothing}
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
          ${node.branch ? html`<svg viewBox="0 0 24 24">${this.designIcon(node.expanded ? 'collapse' : 'expand')}</svg>` : nothing}</span>
        <span part="headline" id="headline-${index}">${this.content(node.item)}</span>
        <span part="mark" aria-hidden="true"><svg part="check" viewBox="0 0 24 24">${this.designIcon('check')}</svg></span>
      </div>
      ${inside.length ? html`<div part="group" role="group">${inside}</div>` : nothing}
    </div>`;
  }

  /**
   * What a node shows. Subclasses can add their own, for example an icon per node. Its name for
   * screen readers is this content.
   */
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

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    tree: { icons: 'expand' | 'collapse' | 'check' };
  }
}
