/**
 * What a layout manager is, and those the application has imported (CMP-layout-on-any-element). A
 * manager lies in shared/layouts/<name>.ts and says where a child goes, from attributes of the
 * child. layout-page.ts applies it to an element of the page, layout-area.ts to the area of a
 * dialog or of tabs. Without Lit, without DOM.
 */

/**
 * The values a child, or the container, has for the attributes of the manager, null for one it does
 * not have.
 */
export type Placement = Readonly<Record<string, string | null>>;

/** Every text it returns is CSS declarations. Of a value of the page, only what it has checked. */
export interface LayoutManager {
  /** The value of `layout` that chooses it. */
  readonly name: string;
  /** The attributes of a child it reads. */
  readonly attributes: readonly string[];
  /** The attributes of the container it reads, if any. */
  readonly container?: readonly string[];
  /** Of the area that holds the children. */
  area(container: Placement): string;
  /** Of an element of the page that is the container: its own size, from its attributes. */
  size?(container: Placement): string;
  /** Of every child. */
  readonly item: string;
  /** Of a child with these attributes. */
  place(placement: Placement): string;
  /** It gives each child a CSS position, which also holds what stands in the child. */
  readonly positions?: boolean;
  /** Of a child that is 0 px high. With it, the heights of the children are observed. */
  readonly empty?: string;
  /** Of the area while its children are higher. */
  readonly scroll?: string;
  /**
   * For an area that scrolls, in a dialog or in tabs: the room around the children for their focus
   * ring, in pixels, as the area cuts off what extends beyond it. It lies outside its place.
   */
  readonly room?: number;
}

/** What a layout sets on the page, besides a tabindex (CMP-layout-on-any-element §5). */
export const MARK = {
  /** On a container of the page: the name of its layout. */
  layout: 'data-facet-layout',
  /** On a container of the page while its children are higher. */
  scrolls: 'data-facet-scrolls',
  /** On a child that is 0 px high: "hidden" where it is not so once it is out of the flow. */
  empty: 'data-facet-empty',
  /** On a container whose tabindex is from the layout. */
  stop: 'data-facet-stop',
  /** On a child of a dialog or of tabs that has a position from there, and a layout of its own. */
  item: 'data-facet-item',
} as const;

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

  /** Every attribute that a manager reads, of a child or of a container. */
  get attributes(): string[] { return [...new Set([...this.managers.values()].flatMap((m) => [...m.attributes, ...m.container ?? []]))]; }

  /** Calls back when a manager is added. Returns the function that stops it. */
  onAdd(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }
}

export const layouts = new LayoutRegistry();

/** What the browser itself takes out of the flow of its parent, and hides while it is closed. */
export const APART = 'dialog, [popover]';
/** Not displayed by the browser, which a display from a layout would undo. */
const CLOSED = '[hidden], dialog:not([open]), [popover]:not(:popover-open)';

/** A text as a CSS string, whatever characters it has. */
const quoted = (text: string) => `"${text.replace(/["\\\0-\x1f\x7f]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `)}"`;

/** The selector of an element with these values, and without the attributes that are null. */
const having = (names: readonly string[], values: Placement) => names.map((name) => {
  const value = values[name] ?? null;
  return value === null ? `:not([${name}])` : `[${name}=${quoted(value)}]`;
}).join('');

/**
 * The rules of a manager for children with these placements. item: the selector of a child for
 * which the given one holds. A rule finds the children by their attributes, and those with the same
 * ones share a rule.
 */
function itemRules(manager: LayoutManager, item: (selector: string) => string, placements: readonly Placement[]): string[] {
  return [
    `${item(`:not(${APART})`)} { ${manager.item} }`,
    ...new Set(placements.map((placement) => `${item(`:not(${APART})${having(manager.attributes, placement)}`)} { ${manager.place(placement)} }`)),
    ...(manager.empty ? [`${item(`[${MARK.empty}]`)} { ${manager.empty} }`, `${item(`[${MARK.empty}="hidden"]`)} { visibility: hidden; }`] : []),
  ];
}

/**
 * The rules for an area in a shadow root, which the selector names, and for the children slotted
 * into it. x and y: the room on the sides, and above and below. Without the focus in it, the area
 * shows and takes nothing there, so it does not lie over what is beside it.
 */
export function slottedRules(manager: LayoutManager, area: string, placements: readonly Placement[], container: Placement = {}, scrolls = false, x = 0, y = 0): string {
  return [
    `${area} { position: relative; margin: ${-y}px ${-x}px; padding: ${y}px ${x}px; ${manager.area(container)} ${scrolls ? manager.scroll : ''} }`,
    ...(x || y ? [`${area}:not(:focus-within) { clip-path: inset(${y}px ${x}px); }`] : []),
    ...itemRules(manager, (selector) => `${area} ::slotted(${selector})`, placements),
  ].join('\n');
}

/** The containers of the page with one layout: their attributes, and those of their children. */
export interface Arranged { manager: LayoutManager; containers: readonly Placement[]; placements: readonly Placement[] }

/**
 * The rules for the containers of the page, in a layer, so that every rule of the page outside one
 * wins. A container can be a child of another: where it stands wins over what it is.
 */
export function pageRules(arranged: readonly Arranged[]): string {
  const of = ({ name }: LayoutManager) => `[${MARK.layout}=${quoted(name)}]`;
  const areas = arranged.flatMap(({ manager, containers }) =>
    // One that is closed or hidden stays so, whatever display its layout needs.
    [...new Set(containers.map((c) => `${of(manager)}:not(${CLOSED})${having(manager.container ?? [], c)} { ${manager.area(c)} ${manager.size?.(c) ?? ''} }`))]);
  const scrolling = arranged.flatMap(({ manager }) => (manager.scroll ? [`${of(manager)}[${MARK.scrolls}] { ${manager.scroll} }`] : []));
  const items = arranged.flatMap(({ manager, placements }) => itemRules(manager, (selector) => `${of(manager)} > ${selector}`, placements));
  return `@layer facet-layout {
@layer area, scroll, item;
@layer area {
[${MARK.layout}]:not([${MARK.item}], ${APART}) { position: relative; }
${areas.join('\n')}
}
@layer scroll {
${scrolling.join('\n')}
}
@layer item {
${items.join('\n')}
}
}`;
}
