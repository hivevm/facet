/**
 * Applies a layout manager to an area of a container (CMP-layout-on-any-element): the slot in its
 * shadow root whose parent has the class `arranged`.
 */
import { nothing, type ReactiveController, type ReactiveControllerHost } from 'lit';
import { emptyRule, layoutRules, layouts, roomRules, type LayoutManager, type Placement } from './layout';

/** The class of an area whose children are arranged. Beside it stands the name of the layout. */
const ARRANGED = 'arranged';

const read = (element: Element, names: readonly string[]): Placement => Object.fromEntries(names.map((name) => [name, element.getAttribute(name)]));

/** The next element around this one that does not let its content out, such as one that scrolls. */
function scroller(element: Element): Element {
  const page = document.scrollingElement ?? document.documentElement;
  for (let e: Element | null | undefined = element; ;) {
    e = e.assignedSlot ?? e.parentElement ?? (e.getRootNode() as Partial<ShadowRoot>).host;
    if (!e || e === document.body || e === document.documentElement) return page;
    const { overflowX, display } = getComputedStyle(e);
    if (overflowX !== 'visible' && display !== 'contents') return e;
  }
}

/**
 * The layout of a container. Its rules lie in a stylesheet of the shadow root and find the children
 * by their attributes: nothing is written to a child, and the CSS of the page wins over them.
 */
export class LayoutArea implements ReactiveController {
  private sheet?: CSSStyleSheet;
  private css = '';
  private stopWaiting?: () => void;
  /** The children, and the attributes that the manager reads of them and of the container. */
  private readonly observer = new MutationObserver(() => this.arrange());
  /** The sizes of the areas and the children, for a manager that depends on them. */
  private readonly sizes = new ResizeObserver((entries) => this.measure(entries.some(({ target }) => this.areas.includes(target as HTMLElement))));
  private readonly sized = new Set<Element>();
  private frame = 0;
  /**
   * What was measured: see base(), the positions of the children without a height, whether the
   * others are higher than the area, and the room.
   */
  private readonly seen = { base: 0, empty: [] as number[], scrolls: false, x: 0, y: 0 };
  /** The areas that the keyboard reaches only while they scroll. */
  private readonly stops = new WeakSet<Element>();

  /**
   * name: of the layout manager. It is read on every update, and may be unknown or none. own: the
   * container is the element of the layout, which also takes its own size from its attributes.
   */
  constructor(private readonly host: ReactiveControllerHost & HTMLElement, private readonly name: () => string, private readonly own = false) {
    host.addController(this);
  }

  /** The manager, once the application has imported it. */
  private get manager(): LayoutManager | undefined { return layouts.get(this.name()); }

  /** The classes of the area while it is arranged, for the markup of the binding. */
  get className() { return this.manager ? `${ARRANGED} ${this.manager.name}` : nothing; }

  private get areas(): HTMLElement[] { return [...this.host.shadowRoot!.querySelectorAll<HTMLElement>(`.${ARRANGED}`)]; }

  hostConnected() {
    this.stopWaiting = layouts.onAdd(() => this.host.requestUpdate());
    // The children may have changed while it was not in the page.
    this.host.requestUpdate();
  }

  hostDisconnected() {
    this.stopWaiting?.();
    this.observer.disconnect();
    cancelAnimationFrame(this.frame);
    this.observeSizes([]);
  }

  hostUpdated() { this.arrange(); }

  private arrange() {
    const { host, manager } = this, root = host.shadowRoot;
    this.observer.disconnect();
    if (!root || !host.isConnected) return;
    if (!manager) {
      this.observeSizes([]);
      for (const area of root.querySelectorAll('[tabindex]')) this.reach(area, false);
      if (this.sheet) root.adoptedStyleSheets = root.adoptedStyleSheets.filter((s) => s !== this.sheet);
      return;
    }
    this.observer.observe(host, { childList: true, attributes: true, attributeFilter: [...manager.container ?? []] });
    for (const child of host.children) this.observer.observe(child, { attributes: true, attributeFilter: [...manager.attributes] });
    this.sheet ??= new CSSStyleSheet();
    // A design installed later replaces the stylesheets of the element.
    if (!root.adoptedStyleSheets.includes(this.sheet)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, this.sheet];
    this.measure(true);
    this.observeSizes(manager.empty || manager.room ? [...this.areas, ...host.children] : []);
  }

  /** The rules as they follow from what was measured last. */
  private rules(manager: LayoutManager): string {
    const { host } = this, { base, empty, scrolls, x, y } = this.seen, area = `.${ARRANGED}`, container = read(host, manager.container ?? []);
    return layoutRules(manager, area, [...host.children].map((child) => read(child, manager.attributes)), container, base, scrolls)
      + (this.own && manager.host ? `\n:host { ${manager.host(container)} }` : '')
      + (manager.room ? roomRules(area, x, y) : '')
      + emptyRule(manager, area, empty, container, base);
  }

  /**
   * Writes the rules, and what depends on the sizes that they give. edges: also measures the room.
   */
  private measure(edges: boolean) {
    const { host, manager, areas, seen } = this, old = this.css;
    if (!manager) return;
    const write = () => { const css = this.rules(manager); if (css !== this.css) this.sheet!.replaceSync(this.css = css); };
    write();
    const shown = areas.find((a) => a.getClientRects().length);
    const relative = manager.container?.some((name) => host.getAttribute(name)?.includes('%'));
    seen.base = relative && shown ? this.base(shown) : 0;
    if (manager.empty) {
      write();
      seen.empty = [...host.children].flatMap((child, i) =>
        (areas.includes(child.assignedSlot?.parentElement as HTMLElement) && !child.getBoundingClientRect().height ? [i + 1] : []));
    }
    write();
    const before = seen.scrolls;
    if (manager.room && shown) {
      seen.scrolls = this.higher(shown);
      if (!seen.scrolls) seen.y = 0;
      write();
    }
    if (manager.room && shown && (edges || seen.scrolls !== before)) {
      // At the edge of what scrolls around it, the room would make that scroll: none there.
      const around = scroller(shown), over = () => [around.scrollWidth - around.clientWidth, around.scrollHeight - around.clientHeight] as const;
      const take = (x: number, y: number) => { Object.assign(seen, { x, y }); write(); return over(); };
      const wanted = seen.scrolls ? manager.room : 0, [x, y] = take(manager.room, wanted);
      if (x > 0 || y > 0) {
        const [x0, y0] = take(0, 0);
        take(x > x0 ? 0 : manager.room, y > y0 ? 0 : wanted);
      }
    }
    if (!manager.room) for (const area of areas) this.reach(area, false);
    else if (shown) this.reach(shown, seen.scrolls);
    if (this.css !== old) this.observeLater();
  }

  /**
   * The areas may have a new size by new rules. Seen in the same round, browsers report an error.
   */
  private observeLater() {
    for (const area of this.areas) this.sizes.unobserve(area);
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => { for (const area of this.areas) if (this.sized.has(area)) this.sizes.observe(area); });
  }

  /** Observes these elements and no other. Those observed already are not reported again. */
  private observeSizes(elements: Element[]) {
    for (const old of this.sized) if (!elements.includes(old)) { this.sizes.unobserve(old); this.sized.delete(old); }
    for (const element of elements) if (!this.sized.has(element)) { this.sizes.observe(element); this.sized.add(element); }
  }

  /**
   * The height that a percentage refers to in the area: that of a child which takes all of it, and
   * 0 where the children decide the height.
   */
  private base(area: HTMLElement): number {
    const probe = document.createElement('div');
    probe.style.cssText = 'flex: none; height: 100%';
    area.append(probe);
    const { height } = probe.getBoundingClientRect();
    probe.remove();
    return height;
  }

  /** Whether the children in the area are higher than it, in the size in which it is seen. */
  private higher(area: HTMLElement): boolean {
    const box = area.getBoundingClientRect(), scale = box.height / area.offsetHeight || 1, { paddingTop, paddingBottom } = getComputedStyle(area);
    const bottoms = [...this.host.children].filter((child) => child.assignedSlot?.parentElement === area)
      .map((child) => child.getBoundingClientRect()).filter(({ height }) => height).map(({ bottom }) => bottom);
    const height = (Math.max(box.top, ...bottoms) - box.top) / scale + area.scrollTop - parseFloat(paddingTop);
    return height > area.offsetHeight - parseFloat(paddingTop) - parseFloat(paddingBottom) + .5;
  }

  /** A tab stop for an area while it scrolls, as not every browser makes one. */
  private reach(area: Element, scrolls: boolean) {
    if (scrolls && !area.hasAttribute('tabindex')) {
      area.setAttribute('tabindex', '0');
      this.stops.add(area);
    } else if (!scrolls && this.stops.delete(area)) area.removeAttribute('tabindex');
  }
}
