/** What a layout measures of its children, for an element of the page and for a dialog or tabs. */
import { APART, MARK } from './layout';

/** Sets or removes an attribute of Facet. Tells whether that changed it. */
export function mark(element: Element, name: string, value: string | null): boolean {
  if (element.getAttribute(name) === value) return false;
  if (value === null) element.removeAttribute(name); else element.setAttribute(name, value);
  return true;
}

/**
 * The boxes that children have in the flow of their container: of one with display: contents, those
 * of its children, and none of what the browser takes out of it.
 */
export function boxes(children: Iterable<Element>): Element[] {
  return [...children].flatMap((child) => {
    if (child.matches(APART)) return [];
    return boxless(child) ? boxes(child.children) : [child];
  });
}

/**
 * Whether an element has no box of its own, so that its children stand in its place. Measures
 * nothing, as it is asked at every change in a container.
 */
export const boxless = (element: Element) => getComputedStyle(element).display === 'contents';

/**
 * Marks the children that are displayed and 0 px high. Each is measured in the flow, as a height in
 * percent may have an effect only out of it. Returns those whose mark changed.
 */
export function markEmpty(children: readonly Element[]): Element[] {
  const before = children.map((child) => child.getAttribute(MARK.empty)), high = (child: Element) => child.getBoundingClientRect().height > 0;
  for (const child of children) mark(child, MARK.empty, null);
  const empty = children.filter((child) => child.getClientRects().length && !child.matches(APART) && !high(child));
  for (const child of empty) mark(child, MARK.empty, '');
  // All at once, as each change between two measurements costs a layout of the page.
  for (const child of empty.filter(high)) mark(child, MARK.empty, 'hidden');
  return children.filter((child, i) => child.getAttribute(MARK.empty) !== before[i]);
}

/** Whether the children are higher than the area, in the size in which it is seen. */
function higher(area: HTMLElement, children: Iterable<Element>): boolean {
  const box = area.getBoundingClientRect(), scale = box.height / area.offsetHeight || 1, { paddingTop, paddingBottom } = getComputedStyle(area);
  const bottoms = boxes(children).map((child) => child.getBoundingClientRect()).filter(({ height }) => height).map(({ bottom }) => bottom);
  const height = (Math.max(box.top, ...bottoms) - box.top) / scale + area.scrollTop - area.clientTop - parseFloat(paddingTop);
  return height > area.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom) + .5;
}

/**
 * Whether an area has to scroll. set: applies it. An area that scrolls may be too narrow for the
 * height of its children only because of its scroll bar, so it stops only if they fit without one.
 */
export function measureScroll(area: HTMLElement, children: Iterable<Element>, before: boolean, set: (scrolls: boolean) => void): boolean {
  let scrolls = higher(area, children);
  if (!scrolls && before) {
    set(false);
    scrolls = higher(area, children);
  }
  set(scrolls);
  return scrolls;
}

/** Takes back a scroll to the side: what gets the focus causes it, also where nothing else can. */
export function onlyDown(area: Element) {
  if (area.scrollLeft && getComputedStyle(area).overflowX === 'hidden') area.scrollLeft = 0;
}

/**
 * Gives an area a tab stop while it scrolls, as not every browser makes one. One with a tabindex of
 * the page keeps that, and one with the focus keeps its stop until it loses it.
 */
export function tabStop(area: HTMLElement, scrolls: boolean) {
  if (scrolls) {
    if (!area.hasAttribute('tabindex')) { area.setAttribute('tabindex', '0'); area.setAttribute(MARK.stop, ''); }
  } else if (area.hasAttribute(MARK.stop)) {
    if (area.matches(':focus')) { area.addEventListener('blur', () => tabStop(area, area.matches(`[${MARK.scrolls}]`)), { once: true }); return; }
    if (area.getAttribute('tabindex') === '0') area.removeAttribute('tabindex');
    area.removeAttribute(MARK.stop);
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
