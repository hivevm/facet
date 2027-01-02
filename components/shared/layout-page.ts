/**
 * Applies the layout managers to the elements of the page that name one in `layout`
 * (CMP-layout-on-any-element). The rules lie in one stylesheet of the page, in the layer
 * facet-layout, and find containers and children by their attributes. The dialog and the tabs do it
 * for their own content, with layout-area.ts.
 */
import { FacetElement } from './facet-element';
import { MARK, layouts, pageRules, type LayoutManager, type Placement } from './layout';
import { Sizes, boxes, boxless, mark, markEmpty, measureScroll, onlyDown, tabStop } from './layout-size';

const read = (element: Element, names: readonly string[]): Placement => Object.fromEntries(names.map((name) => [name, element.getAttribute(name)]));

/** A container, or the copy of one that no longer is. */
const CONCERNED = `[layout], [${MARK.layout}]`;

class PageLayouts {
  private readonly sheet = new CSSStyleSheet();
  private css = '';
  private readonly containers = new Map<HTMLElement, LayoutManager>();
  /** The children that may have a mark. */
  private items = new Set<Element>();
  private readonly observer = new MutationObserver((records) => { if (records.some((r) => this.concerns(r))) this.arrange(); });
  private readonly sizes = new Sizes((elements) => this.measure(new Set(elements.flatMap(around))));

  constructor() {
    layouts.onAdd(() => this.start());
    document.addEventListener('scroll', ({ target }) => { if (this.containers.get(target as HTMLElement)?.scroll) onlyDown(target as HTMLElement); }, true);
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
    const within = (node: Node) => node instanceof Element && ((node.matches(CONCERNED) || !!node.querySelector(CONCERNED)));
    if ([...addedNodes, ...removedNodes].some(within)) return true;
    // In an element without a box, its children stand in the container.
    return target instanceof Element && !!target.closest(`[${MARK.layout}]`) && boxless(target) && around(target).some((e) => this.containers.has(e));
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

    for (const element of document.querySelectorAll<HTMLElement>(`[${MARK.layout}]`)) {
      if (!this.containers.has(element)) mark(element, MARK.layout, null);
      if (!this.containers.get(element)?.scroll) this.scroll(element, false);
    }
    const items = new Set<Element>();
    for (const [element, manager] of this.containers) {
      mark(element, MARK.layout, manager.name);
      if (manager.empty) for (const child of element.children) items.add(child);
    }
    // One that a dialog or tabs have taken over is marked by them.
    for (const child of this.items) if (!items.has(child) && !child.assignedSlot?.closest('.arranged')) mark(child, MARK.empty, null);
    this.items = items;
    const sized = [...this.containers].filter(([, m]) => m.empty || m.scroll).map(([element]) => element);
    this.measure(new Set(sized));
    this.sizes.observe(sized.flatMap((element) => [element, ...element.children, ...boxes(element.children)]));
  }

  private scroll(element: HTMLElement, scrolls: boolean) {
    mark(element, MARK.scrolls, scrolls ? '' : null);
    tabStop(element, scrolls);
  }

  /** What depends on the sizes that the rules give. One that is not displayed stays as it was. */
  private measure(elements: ReadonlySet<HTMLElement>) {
    const changed = new Set<HTMLElement>();
    const shown = [...elements].filter((e) => this.containers.has(e) && e.getClientRects().length);
    const items = shown.filter((e) => this.containers.get(e)!.empty).flatMap((e) => [...e.children]);
    for (const child of markEmpty(items)) changed.add(child.parentElement!);
    for (const element of shown) {
      if (!this.containers.get(element)!.scroll) continue;
      const before = element.hasAttribute(MARK.scrolls);
      const scrolls = measureScroll(element, element.children, before, (s) => { mark(element, MARK.scrolls, s ? '' : null); });
      tabStop(element, scrolls);
      if (scrolls !== before) changed.add(element);
    }
    if (changed.size) this.sizes.later([...changed].flatMap((element) => [element, ...boxes(element.children)]));
  }
}

/** The element and every one around it that may be its container, past those without a box. */
function around(element: Element): HTMLElement[] {
  const found = [element as HTMLElement];
  for (let e = element.parentElement; e; e = e.parentElement) { found.push(e); if (e.getClientRects().length) break; }
  return found;
}

let page: PageLayouts | undefined;

/** Starts to arrange the page. The entry point of each layout calls it; the first call counts. */
export function arrangePage() { page ??= new PageLayouts(); }
