/**
 * Name and description from the page (ACC-names-from-page): aria-label, aria-labelledby,
 * aria-describedby and aria-description on the element reach the control in its shadow root. An id
 * of the page cannot be named from inside a shadow root, so the elements are resolved in the tree
 * of the element and set by ARIA element reflection, which may refer to elements of a
 * shadow-including ancestor tree. Binding layer: needs the DOM, no Lit.
 */

/** A control in the shadow root and what it has of its own. */
export interface AriaTarget {
  control: HTMLElement | null | undefined;
  /**
   * It has a visible name of its own, such as the label of a field: then aria-label and
   * aria-labelledby of the element are not used.
   */
  named: boolean;
  /**
   * Ids in the shadow root read after a name from the page, such as "Start" of the first input of a
   * date range.
   */
  nameSuffix?: string[];
}

/** The attributes of the element that are passed on. */
export const HOST_ARIA = ['aria-label', 'aria-labelledby', 'aria-describedby', 'aria-description'];

const ids = (value: string | null) => (value ?? '').split(/\s+/).filter(Boolean);

/**
 * The elements of the ids in the tree of node (the document or a shadow root). missing: ids without
 * one.
 */
function resolve(node: Node, list: string[]): { found: Element[]; missing: boolean } {
  const root = node.getRootNode() as Document | ShadowRoot;
  const found: (Element | null)[] = list.map((id) => root.getElementById?.(id) ?? null);
  return { found: found.filter((e): e is Element => !!e), missing: found.includes(null) };
}

/**
 * The attributes applyHostAria changed on a control, with what the template had written there
 * (null: nothing).
 */
type Applied = Map<string, string | null>;

/** The controls that applyHostAria changed, by host. */
const applied = new WeakMap<HTMLElement, Map<HTMLElement, Applied>>();

/**
 * Takes back what applyHostAria set, before the host renders again, and writes back what the
 * template had written: Lit only writes an attribute whose value changed, and would leave one as
 * applyHostAria set it.
 */
export function clearHostAria(host: HTMLElement) {
  for (const [control, attributes] of applied.get(host) ?? []) {
    for (const [name, value] of attributes) {
      if (name === 'aria-labelledby') control.ariaLabelledByElements = null;
      if (name === 'aria-describedby') control.ariaDescribedByElements = null;
      if (value === null) control.removeAttribute(name);
      else control.setAttribute(name, value);
    }
  }
  applied.delete(host);
}

/**
 * The aria-label or aria-description of the host as a hidden element in its shadow root, outside of
 * what Lit renders. A control refers to it by aria-labelledby or aria-describedby: an aria-label of
 * the control's own, such as that of a button, stays as it is, and the description is read after
 * the supporting text, which an aria-description would not be, as aria-describedby goes before it.
 */
function textOf(host: HTMLElement, id: 'host-label' | 'host-description', text: string): HTMLElement {
  const root = host.shadowRoot!;
  let span = root.getElementById(id);
  if (!span) {
    span = document.createElement('span');
    span.id = id;
    span.hidden = true;
    root.append(span);
  }
  span.textContent = text;
  return span;
}

/**
 * Passes the ARIA of host on to its targets, after every update of the host. Returns whether an id
 * of the page has no element yet: then the caller watches the page and applies again when it is
 * added.
 */
export function applyHostAria(host: HTMLElement, targets: AriaTarget[]): boolean {
  const labelledBy = resolve(host, ids(host.getAttribute('aria-labelledby')));
  const describedBy = resolve(host, ids(host.getAttribute('aria-describedby')));
  const label = host.getAttribute('aria-label'), description = host.getAttribute('aria-description');
  const changed = new Map<HTMLElement, Applied>();
  for (const { control, named, nameSuffix = [] } of targets) {
    if (!control) continue;
    // What the template wrote, as clearHostAria took back what was set before. Kept to be written
    // back, as Lit only writes what changes.
    const attributes: Applied = new Map(), keep = (name: string) => attributes.set(name, control.getAttribute(name));
    // The supporting text and other parts of the shadow root, read before the description from the
    // page.
    const own = ids(control.getAttribute('aria-describedby'));
    const root = control.getRootNode() as ShadowRoot, inside = (list: string[]) => list.map((id) => root.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const suffix = inside(nameSuffix);
    if (!named && (labelledBy.found.length || label)) {
      keep('aria-labelledby');
      control.ariaLabelledByElements = labelledBy.found.length ? [...labelledBy.found, ...suffix] : [textOf(host, 'host-label', label!), ...suffix];
    }
    // As on a native element, aria-describedby goes before aria-description.
    const page = describedBy.found.length ? describedBy.found : description ? [textOf(host, 'host-description', description)] : [];
    if (page.length) {
      keep('aria-describedby');
      control.ariaDescribedByElements = [...inside(own), ...page];
    }
    if (attributes.size) changed.set(control, attributes);
  }
  if (changed.size) applied.set(host, changed);
  return labelledBy.missing || describedBy.missing;
}
