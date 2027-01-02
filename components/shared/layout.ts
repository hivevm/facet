/**
 * What a layout manager is, and those the application has imported (CMP-layout-on-any-element). A
 * manager lies in shared/layouts/<name>.ts and says where a child goes, from attributes of the
 * child. layout-area.ts applies it to the area of a container. Without Lit, without DOM.
 */

/**
 * The values a child, or the container, has for the attributes of the manager, null for one it does
 * not have.
 */
export type Placement = Readonly<Record<string, string | null>>;

export interface LayoutManager {
  /** The value of `layout` that chooses it. Its element is h5-layout-<name>. */
  readonly name: string;
  /** The attributes of a child it reads. */
  readonly attributes: readonly string[];
  /** The attributes of the container it reads, if any. */
  readonly container?: readonly string[];
  /**
   * CSS declarations of the area that holds the children. base: the height that a percentage of a
   * height refers to, 0 where the children decide it. It is measured only for a container with a
   * percentage in an attribute. scrolls: with a room, the children are higher than the area.
   */
  area(container: Placement, base: number, scrolls: boolean): string;
  /** CSS declarations of an element h5-layout-<name> itself, from its attributes. */
  host?(container: Placement): string;
  /** CSS declarations of every child. */
  readonly item: string;
  /**
   * CSS declarations of a child with these attributes. A value comes from the page: only what the
   * manager has checked may go into them.
   */
  place(placement: Placement): string;
  /** CSS declarations of a child that is 0 px high. With it, their heights are observed. */
  empty?(container: Placement, base: number): string;
  /**
   * For an area that scrolls while its children are higher: the room around them for their focus
   * ring, in pixels, as the area cuts off what extends beyond it. It lies outside its place.
   */
  readonly room?: number;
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
export function layoutRules(manager: LayoutManager, area: string, placements: readonly Placement[], container: Placement = {}, base = 0, scrolls = false): string {
  const rules = new Set<string>();
  for (const placement of placements) {
    const selector = manager.attributes.map((name) => {
      const value = placement[name] ?? null;
      return value === null ? `:not([${name}])` : `[${name}=${quoted(value)}]`;
    }).join('');
    rules.add(`${area} ::slotted(${selector}) { ${manager.place(placement)} }`);
  }
  return [`${area} { ${manager.area(container, base, scrolls)} }`, `${area} ::slotted(*) { ${manager.item} }`, ...rules].join('\n');
}

/**
 * The rules for the room around the children, x on the sides and y above and below. Without the
 * focus in it, the area shows and takes nothing there, so it does not lie over what is beside it.
 */
export const roomRules = (area: string, x: number, y: number): string =>
  `\n${area} { margin: ${-y}px ${-x}px; padding: ${y}px ${x}px; }\n${area}:not(:focus-within) { clip-path: inset(${y}px ${x}px); }`;

/** The rule for the children that are 0 px high, by their position among the children, from 1. */
export const emptyRule = (manager: LayoutManager, area: string, positions: readonly number[], container: Placement, base: number): string =>
  (manager.empty && positions.length ? `\n${positions.map((n) => `${area} ::slotted(:nth-child(${n}))`).join(', ')} { ${manager.empty(container, base)} }` : '');
