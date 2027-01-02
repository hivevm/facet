/** What a layout measures of its children, for an element of the page and for a dialog or tabs. */
import { MARK } from './layout';

/** Sets or removes an attribute of Facet. Tells whether that changed it. */
export function mark(element: Element, name: string, value: string | null): boolean {
  if (element.getAttribute(name) === value) return false;
  if (value === null) element.removeAttribute(name); else element.setAttribute(name, value);
  return true;
}

/** Marks the children that are displayed and 0 px high. Tells whether a mark changed. */
export function markEmpty(children: readonly Element[]): boolean {
  const empty = children.map((child) => child.getClientRects().length > 0 && !child.getBoundingClientRect().height);
  return children.map((child, i) => mark(child, MARK.empty, empty[i] ? '' : null)).includes(true);
}

/** Whether the children are higher than the area, in the size in which it is seen. */
export function higher(area: HTMLElement, children: readonly Element[]): boolean {
  const box = area.getBoundingClientRect(), scale = box.height / area.offsetHeight || 1, { paddingTop, paddingBottom } = getComputedStyle(area);
  const bottoms = children.map((child) => child.getBoundingClientRect()).filter(({ height }) => height).map(({ bottom }) => bottom);
  const height = (Math.max(box.top, ...bottoms) - box.top) / scale + area.scrollTop - area.clientTop - parseFloat(paddingTop);
  return height > area.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom) + .5;
}

/** Gives areas a tab stop while they scroll, as not every browser makes one. */
export class TabStops {
  private readonly own = new WeakSet<Element>();

  /** An area with a tabindex of its own keeps it. */
  set(area: Element, scrolls: boolean) {
    if (scrolls && !area.hasAttribute('tabindex')) {
      area.setAttribute('tabindex', '0');
      this.own.add(area);
    } else if (!scrolls && this.own.delete(area)) area.removeAttribute('tabindex');
  }
}

/** Tells when elements change their size. */
export class Sizes {
  private readonly observer: ResizeObserver;
  private readonly observed = new Set<Element>();
  private readonly waiting = new Set<Element>();
  private frame = 0;

  constructor(changed: (elements: Element[]) => void) {
    this.observer = new ResizeObserver((entries) => changed(entries.map(({ target }) => target)));
  }

  /** Observes these elements and no other. Those observed already are not reported again. */
  observe(elements: readonly Element[]) {
    const wanted = new Set(elements);
    for (const old of this.observed) if (!wanted.has(old)) { this.observer.unobserve(old); this.observed.delete(old); }
    for (const element of wanted) if (!this.observed.has(element)) { this.observer.observe(element); this.observed.add(element); }
  }

  /**
   * These have changed because of what was observed. Seen in the same round, browsers report an
   * error, so they are looked at again in the next one.
   */
  later(elements: readonly Element[]) {
    for (const element of elements) { this.observer.unobserve(element); this.waiting.add(element); }
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => {
      for (const element of this.waiting) if (this.observed.has(element)) this.observer.observe(element);
      this.waiting.clear();
    });
  }
}
