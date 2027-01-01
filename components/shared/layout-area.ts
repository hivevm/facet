/**
 * Applies a layout manager to an area of a container (CMP-layout-managers): the slot in its shadow
 * root whose parent has the class `arranged`.
 */
import { nothing, type ReactiveController, type ReactiveControllerHost } from 'lit';
import { layoutRules, layouts, type LayoutManager } from './layout';

/** The class of an area whose children are arranged. */
const ARRANGED = 'arranged';

/**
 * The layout of a container. Its rules lie in a stylesheet of the shadow root and find the children
 * by their attributes: nothing is written to a child, and the CSS of the page wins over them.
 */
export class LayoutArea implements ReactiveController {
  private sheet?: CSSStyleSheet;
  private css = '';
  private stopWaiting?: () => void;
  /** The children, and the attributes of each that the manager reads. */
  private readonly observer = new MutationObserver(() => this.arrange());

  /** name: of the layout manager. It is read on every update, and may be unknown or none. */
  constructor(private readonly host: ReactiveControllerHost & HTMLElement, private readonly name: () => string) {
    host.addController(this);
  }

  /** The manager, once the application has imported it. */
  private get manager(): LayoutManager | undefined { return layouts.get(this.name()); }

  /** The class of the area while it is arranged, for the markup of the binding. */
  get className() { return this.manager ? ARRANGED : nothing; }

  hostConnected() {
    this.stopWaiting = layouts.onAdd(() => this.host.requestUpdate());
    // The children may have changed while it was not in the page.
    this.host.requestUpdate();
  }

  hostDisconnected() {
    this.stopWaiting?.();
    this.observer.disconnect();
  }

  hostUpdated() { this.arrange(); }

  private arrange() {
    const { host, manager } = this, root = host.shadowRoot;
    this.observer.disconnect();
    if (!root || !host.isConnected) return;
    if (!manager) {
      if (this.sheet) root.adoptedStyleSheets = root.adoptedStyleSheets.filter((s) => s !== this.sheet);
      return;
    }
    const children = [...host.children];
    this.observer.observe(host, { childList: true });
    for (const child of children) this.observer.observe(child, { attributes: true, attributeFilter: [...manager.attributes] });
    this.sheet ??= new CSSStyleSheet();
    const css = layoutRules(manager, `.${ARRANGED}`, children.map((child) =>
      Object.fromEntries(manager.attributes.map((name) => [name, child.getAttribute(name)]))));
    if (css !== this.css) this.sheet.replaceSync(this.css = css);
    // A design installed later replaces the stylesheets of the element.
    if (!root.adoptedStyleSheets.includes(this.sheet)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, this.sheet];
  }
}
