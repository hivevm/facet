/**
 * Binding of the tooltip as a part of another component (ARCH-views-render-into-host): the tooltip
 * of facet for parts of its shadow root, such as the segments of a segmented button that show an
 * icon alone. Not an element of its own: it renders into the shadow root of the component, as the
 * pickers do (ARCH-views-render-into-host), with the behavior of h5-tooltip. A part that has one
 * carries data-tooltip with its text; while the tooltip belongs to it, it also carries
 * data-tooltip-anchor, which tooltipBox makes the anchor of the box. The component renders render()
 * once in its template and adds the look of its design, tooltipLook in designs/<design>/tooltip.ts.
 * The text is the name of its part, which the part has already, so it is not referred to for screen
 * readers. A part that has opened a popup, aria-expanded="true", shows none: the popup is in its
 * place.
 */
import { html, type ReactiveController, type ReactiveControllerHost } from 'lit';
import { TooltipBehavior } from './behavior';

export interface TooltipHost extends ReactiveControllerHost {
  readonly renderRoot: HTMLElement | DocumentFragment;
}

/** The part with a tooltip that an event concerns, from the inside out. */
const anchorOf = (e: Event) => (e.composedPath() as Element[]).find((n) => n instanceof Element && n.hasAttribute('data-tooltip')) as HTMLElement | undefined;
/** Whether a part shows its tooltip: not while it has opened a popup. */
const shows = (anchor: HTMLElement) => anchor.getAttribute('aria-expanded') !== 'true';
const isTooltip = (e: Event) => (e.composedPath() as Element[]).some((n) => n instanceof Element && n.id === 'tooltip');

export class TooltipView implements ReactiveController {
  protected behavior = new TooltipBehavior(() => this.host.requestUpdate());
  /** The part the tooltip belongs to. */
  private anchor?: HTMLElement;
  private root?: HTMLElement | DocumentFragment;
  private readonly onEscape = (e: KeyboardEvent) => { if (e.key === 'Escape') this.behavior.dismiss(); };

  private readonly listeners: [string, (e: Event) => void][] = [
    ['pointerover', (e) => {
      if ((e as PointerEvent).pointerType === 'touch') return;
      const anchor = anchorOf(e);
      // On the tooltip itself it stays, so that the pointer can move onto it.
      if (anchor) { if (shows(anchor)) this.point(anchor); }
      else if (isTooltip(e)) this.behavior.enter();
    }],
    ['pointerout', (e) => {
      const to = (e as PointerEvent).relatedTarget as Node | null;
      if ((anchorOf(e) || isTooltip(e)) && !(to && this.root?.contains(to) && (to as Element).closest?.('[data-tooltip], #tooltip'))) this.behavior.leave();
    }],
    ['pointerdown', () => this.behavior.dismiss()],
    ['focusin', (e) => {
      const anchor = anchorOf(e);
      if (!anchor || !shows(anchor) || !anchor.matches(':focus-visible')) return;
      this.show(anchor);
      this.behavior.focus();
    }],
    ['focusout', () => this.behavior.blur()],
  ];

  constructor(private host: TooltipHost) {
    host.addController(this);
  }

  get open() { return this.behavior.state.open; }

  hostConnected() {
    this.root = this.host.renderRoot;
    for (const [type, listener] of this.listeners) this.root.addEventListener(type, listener);
  }

  hostDisconnected() {
    for (const [type, listener] of this.listeners) this.root?.removeEventListener(type, listener);
    this.behavior.dismiss();
    document.removeEventListener('keydown', this.onEscape, true);
  }

  hostUpdated() {
    const box = this.root && (this.root as ParentNode).querySelector<HTMLElement>('#tooltip');
    // A part that has opened a popup meanwhile, by a key, hides it.
    const open = this.open && !!this.anchor?.isConnected && shows(this.anchor);
    this.anchor?.toggleAttribute('data-tooltip-anchor', open);
    if (box && open !== box.matches(':popover-open')) box.togglePopover(open);
    // Escape works wherever the focus is, a pointer does not move it.
    if (open) document.addEventListener('keydown', this.onEscape, true);
    else document.removeEventListener('keydown', this.onEscape, true);
  }

  /** The tooltip, once in the template of the component, at its current part. */
  render() {
    return html`<span part="tooltip" id="tooltip" role="tooltip" popover="manual" aria-hidden="true">${this.anchor?.dataset.tooltip ?? ''}</span>`;
  }

  /**
   * The pointer is on a part: a tooltip that is open moves to it at once, otherwise it shows after
   * the pause.
   */
  private point(anchor: HTMLElement) {
    if (this.open && anchor !== this.anchor) { this.show(anchor); return; }
    this.show(anchor, false);
    this.behavior.enter();
  }

  /** The tooltip belongs to anchor, with its text. */
  private show(anchor: HTMLElement, update = true) {
    const changed = anchor !== this.anchor;
    if (changed) this.anchor?.removeAttribute('data-tooltip-anchor');
    this.anchor = anchor;
    this.behavior.configure({ text: anchor.dataset.tooltip ?? '' });
    if (changed && update) this.host.requestUpdate();
  }
}
