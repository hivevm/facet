/**
 * What a layout manager is, and those the application has imported (CMP-layout-managers). A manager
 * lies in shared/layouts/<name>.ts and says where a child goes, from attributes of the child.
 * layout-area.ts applies it to the area of a container. Without Lit, without DOM.
 */

/** The values a child has for the attributes of the manager, null for one it does not have. */
export type Placement = Readonly<Record<string, string | null>>;

export interface LayoutManager {
  /** The value of `layout` that chooses it. Its element is h5-layout-<name>. */
  readonly name: string;
  /** The attributes of a child it reads. */
  readonly attributes: readonly string[];
  /** CSS declarations of the area that holds the children. */
  readonly area: string;
  /** CSS declarations of every child. */
  readonly item: string;
  /**
   * CSS declarations of a child with these attributes. A value comes from the page: only what the
   * manager has checked may go into them.
   */
  place(placement: Placement): string;
}

/** Holds the layout managers of an application. The framework has one, `layouts`. */
export class LayoutRegistry {
  private readonly managers = new Map<string, LayoutManager>();
  private readonly listeners = new Set<() => void>();

  /** Makes a manager known to the containers, also to those that already ask for it. */
  add(manager: LayoutManager) {
    this.managers.set(manager.name, manager);
    for (const listener of [...this.listeners]) listener();
  }

  get(name: string): LayoutManager | undefined { return this.managers.get(name); }

  /** Calls back when a manager is added. Returns the function that stops it. */
  onAdd(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }
}

export const layouts = new LayoutRegistry();

/** A text as a CSS string, whatever characters it has. */
const quoted = (text: string) => `"${text.replace(/["\\\0-\x1f\x7f]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `)}"`;

/**
 * The rules of a manager for children with these placements, in the area that the selector names.
 * A rule finds its children by their attributes, so nothing is written to a child. Children with
 * the same attributes share a rule.
 */
export function layoutRules(manager: LayoutManager, area: string, placements: readonly Placement[]): string {
  const rules = new Set<string>();
  for (const placement of placements) {
    const selector = manager.attributes.map((name) => {
      const value = placement[name] ?? null;
      return value === null ? `:not([${name}])` : `[${name}=${quoted(value)}]`;
    }).join('');
    rules.add(`${area} ::slotted(${selector}) { ${manager.place(placement)} }`);
  }
  return [`${area} { ${manager.area} }`, `${area} ::slotted(*) { ${manager.item} }`, ...rules].join('\n');
}
