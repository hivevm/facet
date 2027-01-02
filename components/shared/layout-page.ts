/**
 * Applies the layout managers to the elements of the page that name one in `layout`
 * (CMP-layout-on-any-element). The rules lie in one stylesheet of the page, in the layer
 * facet-layout, and find containers and children by their attributes. The dialog and the tabs do it
 * for their own content, with layout-area.ts.
 */
import { FacetElement } from './facet-element';
import { MARK, layouts, pageRules, type LayoutManager, type Placement } from './layout';
import { Sizes, TabStops, higher, mark, markEmpty } from './layout-size';

const read = (element: Element, names: readonly string[]): Placement => Object.fromEntries(names.map((name) => [name, element.getAttribute(name)]));

class PageLayouts {
  private readonly sheet = new CSSStyleSheet();
  private css = '';
  private readonly containers = new Map<HTMLElement, LayoutManager>();
  /** The elements that have an attribute of a layout. */
  private marked = new Set<Element>();
  private readonly stops = new TabStops();
  private readonly observer = new MutationObserver((records) => { if (records.some((r) => this.concerns(r))) this.arrange(); });
  private readonly sizes = new Sizes((elements) => this.measure(new Set(elements.flatMap((e) => [e, e.parentElement!]) as HTMLElement[])));

  constructor() {
    layouts.onAdd(() => this.start());
    this.start();
  }

  /** Again for each manager, as it may read further attributes. */
  private start() {
    this.observer.disconnect();
    this.observer.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['layout', ...layouts.attributes] });
    this.arrange();
  }

  /** Most changes of a page are in no container. */
  private concerns({ type, target, attributeName, addedNodes, removedNodes }: MutationRecord): boolean {
    if (this.containers.has(target as HTMLElement) || attributeName === 'layout') return true;
    if (type === 'attributes') return this.containers.has(target.parentElement!);
    const within = (node: Node) => node instanceof Element && (node.matches('[layout]') || !!node.querySelector('[layout]'));
    return [...addedNodes, ...removedNodes].some(within);
  }

  private arrange() {
    this.containers.clear();
    for (const element of document.querySelectorAll<HTMLElement>('[layout]')) {
      const manager = layouts.get(element.getAttribute('layout')!);
      // A component of Facet arranges its content itself, or does not take a layout.
      if (manager && !element.localName.startsWith('h5-') && !(element instanceof FacetElement)) this.containers.set(element, manager);
    }
    const arranged = [...new Set(this.containers.values())].map((manager) => {
      const own = [...this.containers].filter(([, m]) => m === manager).map(([element]) => element);
      return { manager, containers: own.map((e) => read(e, manager.container ?? [])), placements: own.flatMap((e) => [...e.children].map((child) => read(child, manager.attributes))) };
    });
    const css = pageRules(arranged);
    if (css !== this.css) this.sheet.replaceSync(this.css = css);
    // The page may replace its list of stylesheets.
    if (!document.adoptedStyleSheets.includes(this.sheet)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, this.sheet];

    const before = this.marked;
    this.marked = new Set();
    for (const [element, manager] of this.containers) {
      this.marked.add(element);
      mark(element, MARK.layout, manager.name);
      if (manager.empty) for (const child of element.children) this.marked.add(child);
    }
    for (const element of before) {
      const manager = this.containers.get(element as HTMLElement);
      if (!manager) mark(element, MARK.layout, null);
      if (!manager?.scroll) { mark(element, MARK.scrolls, null); this.stops.set(element, false); }
      // Also a child that is no longer in the page, or that a dialog has taken over.
      if (!this.containers.get(element.parentElement!)?.empty) mark(element, MARK.empty, null);
    }
    const sized = [...this.containers].filter(([, m]) => m.empty || m.scroll).map(([element]) => element);
    this.measure(new Set(sized));
    this.sizes.observe(sized.flatMap((element) => [element, ...element.children]));
  }

  /** What depends on the sizes that the rules give. One that is not displayed stays as it was. */
  private measure(elements: ReadonlySet<HTMLElement>) {
    const changed = new Set<Element>();
    const shown = [...elements].filter((e) => this.containers.has(e) && e.getClientRects().length);
    for (const element of shown) if (this.containers.get(element)!.empty && markEmpty([...element.children])) changed.add(element);
    for (const element of shown) {
      if (!this.containers.get(element)!.scroll) continue;
      const scrolls = higher(element, [...element.children]);
      if (mark(element, MARK.scrolls, scrolls ? '' : null)) changed.add(element);
      this.stops.set(element, scrolls);
    }
    if (changed.size) this.sizes.later([...changed]);
  }
}

let page: PageLayouts | undefined;

/** Starts to arrange the page. The entry point of each layout calls it; the first call counts. */
export function arrangePage() { page ??= new PageLayouts(); }
