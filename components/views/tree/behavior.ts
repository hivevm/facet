/**
 * State, actions and reactions. Without Lit, without DOM. Moving and searching: shared/list.ts, the
 * visible nodes are its options.
 */
import { ListBehavior, type ListState } from '../../shared/list';
import { inOrder, toggled, type Option } from '../../shared/option';
import { custom, type Problem } from '../../shared/problem';

/**
 * An entry of the tree, given by the application. A node with children, even an empty array, can be
 * expanded.
 */
export interface TreeItem { value: string; label: string; disabled?: boolean; children?: TreeItem[] }

/** A visible node: an option with its place in the tree. */
export interface TreeNode extends Option {
  item: TreeItem;
  /** 1 for the nodes at the top. */
  level: number;
  /** Index of the parent among the visible nodes, -1 at the top. */
  parent: number;
  /** Values of the parent, its parent and so on. */
  ancestors: string[];
  /** Has children, so it can be expanded. */
  branch: boolean;
  expanded: boolean;
  /** Number of its siblings including itself, and its position among them, from 1. */
  size: number;
  position: number;
}

export interface TreeState extends ListState {
  items: TreeItem[];
  /** The visible nodes, in their order: the nodes at the top and the children of expanded nodes. */
  options: TreeNode[];
  /** Values of the expanded nodes. */
  expanded: string[];
  /**
   * Values of the selected nodes, in the order of the tree. Values without a node stay at the end.
   * Without multiple: at most one.
   */
  values: string[];
  multiple: boolean;
  required: boolean;
  touched: boolean;
  /** Set by the application, for checks the tree does not know. */
  customError: string;
  /** The problem that is currently shown. */
  error: Problem | null;
}
export type Reaction = 'input' | 'change' | 'toggle';
export type TreeConfig = Pick<TreeState, 'items' | 'expanded' | 'values' | 'multiple' | 'required' | 'disabled' | 'customError'>;

/** Every node, also the hidden ones, depth first. */
function everyNode(items: readonly TreeItem[]): TreeItem[] {
  return items.flatMap((item) => [item, ...everyNode(item.children ?? [])]);
}

export class TreeBehavior extends ListBehavior<TreeState> {
  state: TreeState = {
    items: [], options: [], expanded: [], values: [], multiple: false, open: true, active: -1,
    required: false, disabled: false, touched: false, customError: '', error: null,
  };

  constructor(private notify: (reaction?: Reaction) => void = () => {}) { super(); }

  configure(patch: Partial<TreeConfig>) {
    Object.assign(this.state, patch);
    this.state.values = this.fit(this.state.values);
    this.rebuild();
    this.settle();
    // Always open, as soon as there is something to choose.
    this.open();
  }

  /** Value of the first selected node, or empty. */
  get value(): string { return this.state.values[0] ?? ''; }

  /** Whether the visible node at an index is selected. */
  checked(index: number): boolean {
    const node = this.state.options[index];
    return !!node && this.state.values.includes(node.value);
  }

  /** Indices of the selected visible nodes. */
  get selected(): number[] { return this.state.options.flatMap((_, i) => (this.checked(i) ? [i] : [])); }

  /** Selects a node, with multiple checks or unchecks it. Without an index: the active node. */
  select(index = this.state.active) {
    const node = this.state.options[index];
    if (this.state.disabled || !node || node.disabled) return;
    const { values, multiple } = this.state;
    const next = multiple ? toggled(everyNode(this.state.items).map(this.option), values, node.value) : [node.value];
    const changed = next.length !== values.length || next.some((v, i) => v !== values[i]);
    this.update({ values: next, active: index, touched: true });
    if (!changed) return;
    this.notify('input');
    this.notify('change');
  }

  /** Shows the children of a node. Without an index: of the active node. */
  expand(index = this.state.active) { this.setExpanded([index], true); }

  /** Hides the children of a node. The active node moves to it if it was one of them. */
  collapse(index = this.state.active) { this.setExpanded([index], false); }

  /** Expands a collapsed node and collapses an expanded one. */
  toggle(index = this.state.active) {
    const node = this.state.options[index];
    if (node) this.setExpanded([index], !node.expanded);
  }

  /** Expands every sibling of the active node, the node included. */
  expandSiblings() {
    const node = this.state.options[this.state.active];
    if (!node) return;
    this.setExpanded(this.state.options.flatMap((n, i) => (n.parent === node.parent ? [i] : [])), true);
  }

  /** Arrow right: expands a collapsed node, goes from an expanded one to its first child. */
  inward() {
    const { active, options } = this.state, node = options[active];
    if (!node?.branch || this.state.disabled) return;
    if (!node.expanded) this.expand();
    else if (options[active + 1]?.parent === active && !options[active + 1]!.disabled) this.update({ active: active + 1 });
  }

  /** Arrow left: collapses an expanded node, goes from any other one to its parent. */
  outward() {
    const { active, options } = this.state, node = options[active];
    if (!node || this.state.disabled) return;
    if (node.expanded) this.collapse();
    else if (node.parent >= 0) this.update({ active: node.parent });
  }

  /** The tree is left. */
  commit() { if (!this.state.disabled) this.update({ touched: true }); }

  reset(values: string[]) { this.update({ values: this.fit(values), touched: false }); }

  /** Error, regardless of whether it is shown yet. */
  get problem(): Problem | null {
    const { customError, required, values } = this.state;
    return custom(customError) ?? (required && !values.length ? { code: 'required' } : null);
  }

  /** The first selected visible node, otherwise the first selectable one. */
  protected get start(): number { return this.selected.find((i) => this.enabled.includes(i)) ?? super.start; }

  private setExpanded(indices: number[], open: boolean) {
    if (this.state.disabled) return;
    let { expanded } = this.state;
    for (const index of indices) {
      const node = this.state.options[index];
      if (!node?.branch || node.disabled || node.expanded === open) continue;
      expanded = open ? [...expanded, node.value] : expanded.filter((v) => v !== node.value);
    }
    if (expanded === this.state.expanded) return;
    this.state.expanded = expanded;
    this.rebuild();
    this.notify('toggle');
  }

  private option = (item: TreeItem): Option => ({ value: item.value, label: item.label, group: '', disabled: !!item.disabled });

  /** Computes the visible nodes. The active node stays, or becomes its closest visible ancestor. */
  private rebuild() {
    const before = this.state.options[this.state.active];
    const open = new Set(this.state.expanded), nodes: TreeNode[] = [];
    const add = (items: readonly TreeItem[], parent: number, ancestors: string[], disabled: boolean) => items.forEach((item, i) => {
      const off = disabled || !!item.disabled, branch = !!item.children;
      const node: TreeNode = {
        ...this.option(item), disabled: off, item, level: ancestors.length + 1, parent, ancestors,
        branch, expanded: branch && open.has(item.value), size: items.length, position: i + 1,
      };
      nodes.push(node);
      // Children of a disabled node are disabled as well.
      if (node.expanded) add(item.children!, nodes.length - 1, [item.value, ...ancestors], off);
    });
    add(this.state.items, -1, [], false);
    let active = -1;
    if (before) for (const value of [before.value, ...before.ancestors]) {
      active = nodes.findIndex((n) => n.value === value);
      if (active >= 0) break;
    }
    this.update({ options: nodes, active: this.state.open ? active : -1 });
  }

  /** Without duplicates, in the order of the tree, and without multiple at most one. */
  private fit(values: string[]): string[] {
    const unique = inOrder(everyNode(this.state.items).map(this.option), values);
    return this.state.multiple ? unique : [...new Set(values)].slice(0, 1);
  }

  protected update(patch: Partial<TreeState>) {
    Object.assign(this.state, patch);
    const { touched, customError, disabled } = this.state;
    this.state.error = !disabled && (touched || customError) ? this.problem : null;
    this.notify();
  }
}
