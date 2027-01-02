/**
 * Applies a layout manager to an area of a dialog or of tabs (CMP-layout-on-any-element): the slot
 * in the shadow root whose parent has the class `arranged`.
 */
import { nothing, type ReactiveController, type ReactiveControllerHost } from 'lit';
import { MARK, layouts, slottedRules, type LayoutManager, type Placement } from './layout';
import { Sizes, boxes, boxless, mark, markEmpty, measureScroll, onlyDown, tabStop } from './layout-size';

/** The class of an area whose children are arranged. Beside it stands the name of the layout. */
const ARRANGED = 'arranged';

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
 * by their attributes, so the CSS of the page wins over them.
 */
export class LayoutArea implements ReactiveController {
  private sheet?: CSSStyleSheet;
  private css = '';
  private stopWaiting?: () => void;
  /** The children, and the attributes that the manager reads of them and of the container. */
  private readonly observer = new MutationObserver(() => this.arrange());
  private readonly sizes = new Sizes((elements) => this.measure(elements.some((e) => this.areas.includes(e as HTMLElement))));
  /** The children that may have an attribute of the layout. */
  private marked: Element[] = [];
  /** Whether the children are higher than the area, and the room for their focus ring. */
  private readonly seen = { scrolls: false, x: 0, y: 0 };

  /** name: of the layout manager. It is read on every update, and may be unknown or none. */
  constructor(private readonly host: ReactiveControllerHost & HTMLElement, private readonly name: () => string) {
    host.addController(this);
  }

  /** The manager, once the application has imported it. */
  private get manager(): LayoutManager | undefined { return layouts.get(this.name()); }

  /** The classes of the area while it is arranged, for the markup of the binding. */
  get className() { return this.manager ? `${ARRANGED} ${this.manager.name}` : nothing; }

  private get areas(): HTMLElement[] { return [...this.host.shadowRoot!.querySelectorAll<HTMLElement>(`.${ARRANGED}`)]; }

  /** The children in an area. Others, such as the actions of a dialog, are not arranged. */
  private items(area: Element): Element[] { return [...this.host.children].filter((child) => child.assignedSlot?.parentElement === area); }

  hostConnected() {
    this.stopWaiting = layouts.onAdd(() => this.host.requestUpdate());
    // The children may have changed while it was not in the page.
    this.host.requestUpdate();
  }

  hostDisconnected() {
    this.stopWaiting?.();
    this.observer.disconnect();
    this.sizes.observe([]);
    // The children may go elsewhere without it.
    this.release();
  }

  /** Takes the marks from the children but these. */
  private release(but: Element[] = []) {
    for (const child of this.marked) if (!but.includes(child)) for (const name of [MARK.empty, MARK.item]) mark(child, name, null);
    this.marked = but;
  }

  hostUpdated() { this.arrange(); }

  private arrange() {
    const { host, manager } = this, root = host.shadowRoot;
    this.observer.disconnect();
    if (!root || !host.isConnected) return;
    const areas = manager ? this.areas : [], items = areas.flatMap((area) => this.items(area));
    this.release(items);
    for (const child of items) {
      mark(child, MARK.item, manager!.positions && child.hasAttribute('layout') ? '' : null);
      if (!manager!.empty) mark(child, MARK.empty, null);
    }
    if (!manager?.scroll) for (const area of root.querySelectorAll<HTMLElement>(`[${MARK.stop}]`)) { mark(area, MARK.scrolls, null); tabStop(area, false); }
    this.sizes.observe(manager?.empty || manager?.scroll ? [...areas, ...items, ...boxes(items)] : []);
    if (!manager) {
      if (this.sheet) root.adoptedStyleSheets = root.adoptedStyleSheets.filter((s) => s !== this.sheet);
      return;
    }
    this.observer.observe(host, { childList: true, attributes: true, attributeFilter: [...manager.container ?? []] });
    for (const child of host.children) this.observer.observe(child, { attributes: true, attributeFilter: ['layout', 'slot', ...manager.attributes] });
    // What comes into an element without a box stands in the area.
    for (const child of items.filter(boxless)) this.observer.observe(child, { childList: true, subtree: true, attributes: true, attributeFilter: ['layout', 'slot', ...manager.attributes] });
    this.sheet ??= new CSSStyleSheet();
    // A design installed later replaces the stylesheets of the element.
    if (!root.adoptedStyleSheets.includes(this.sheet)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, this.sheet];
    this.measure(true);
  }

  /** Writes the rules as they follow from what was measured last. */
  private write(manager: LayoutManager) {
    const { host } = this, { scrolls, x, y } = this.seen;
    const read = (element: Element, names: readonly string[]): Placement => Object.fromEntries(names.map((name) => [name, element.getAttribute(name)]));
    const css = slottedRules(manager, `.${ARRANGED}`, [...host.children].map((child) => read(child, manager.attributes)), read(host, manager.container ?? []), scrolls, x, y);
    if (css !== this.css) this.sheet!.replaceSync(this.css = css);
  }

  /**
   * Writes the rules, and what depends on the sizes that they give. edges: also measures the room.
   */
  private measure(edges: boolean) {
    const { manager, areas, seen } = this, old = this.css;
    if (!manager) return;
    if (!manager.scroll) Object.assign(seen, { scrolls: false, x: 0, y: 0 });
    this.write(manager);
    const area = areas.find((a) => a.getClientRects().length);
    if (!area) return;
    const marks = !!manager.empty && markEmpty(this.items(area)).length > 0;
    if (manager.scroll) {
      const before = seen.scrolls, room = manager.room ?? 0;
      measureScroll(area, this.items(area), before, (scrolls) => {
        seen.scrolls = scrolls;
        if (!scrolls) seen.y = 0;
        this.write(manager);
      });
      if (edges || seen.scrolls !== before) {
        // At the edge of what scrolls around it, the room would make that scroll: none there.
        const around = scroller(area), over = () => [around.scrollWidth - around.clientWidth, around.scrollHeight - around.clientHeight] as const;
        const take = (x: number, y: number) => { Object.assign(seen, { x, y }); this.write(manager); return over(); };
        const wanted = seen.scrolls ? room : 0, [x, y] = take(room, wanted);
        if (x > 0 || y > 0) {
          const [x0, y0] = take(0, 0);
          take(x > x0 ? 0 : room, y > y0 ? 0 : wanted);
        }
      }
      mark(area, MARK.scrolls, seen.scrolls ? '' : null);
      tabStop(area, seen.scrolls);
      area.onscroll = () => onlyDown(area);
    }
    if (marks || this.css !== old) this.sizes.later([...areas, ...boxes(this.items(area))]);
  }
}
