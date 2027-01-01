/**
 * Binding of the progress indicator: properties, semantics and the markup for bar and circle. The
 * entry of the installed design draws it; without one, it renders headless.
 */
import { html, svg, nothing, type PropertyDeclarations } from 'lit';
import { ProgressBehavior } from './behavior';
import { FacetElement } from '../../shared/facet-element';
import { progressHeadless, headlessProgressSize } from './frame';
import type { DesignIcon } from '../../shared/design';

/** The element itself has the role, so that aria-label on it is its name. */
export abstract class ProgressElement extends FacetElement {
  protected static readonly component = 'progress';
  declare protected readonly designIcon: DesignIcon<'progress'>;
  /** Without a design: the headless progress. An entry of the installed design replaces it. */
  static styles = progressHeadless;
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    value: { type: Number },
    max: { type: Number },
  };
  declare variant: 'linear' | 'circular';
  /** Without a value, only that something is happening is shown. */
  declare value: number | null;
  declare max: number;

  protected behavior = new ProgressBehavior();

  constructor() {
    super();
    this.variant = 'linear';
    this.value = null;
    this.max = 100;
    this.internals.role = 'progressbar';
    this.internals.ariaValueMin = '0';
    this.internals.ariaValueMax = '100';
  }

  /**
   * The measurements of the circle: those the frame of the design gives the host, else headless.
   * Read when the element is connected and when it takes a design, not while it renders, so that a
   * render while it is disconnected keeps them. An element in no slot yet, as in tabs that have not
   * rendered, has no styles in most browsers: it is read when it gets a size.
   */
  private circle = { diameter: headlessProgressSize.diameter, width: headlessProgressSize.circleThickness, gap: headlessProgressSize.gap };

  connectedCallback() {
    super.connectedCallback();
    this.readCircle();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.placed.disconnect();
  }

  private placed = new ResizeObserver(() => this.readCircle());

  protected designAdopted() {
    this.readCircle();
  }

  private readCircle() {
    if (!this.isConnected) return;
    const style = getComputedStyle(this);
    this.placed.disconnect();
    if (!style.display) {
      this.placed.observe(this);
      return;
    }
    const size = (name: string, own: number) => {
      const given = Number.parseFloat(style.getPropertyValue(`--h5-progress-${name}`));
      return Number.isFinite(given) ? given : own;
    };
    const circle = {
      diameter: size('diameter', headlessProgressSize.diameter), width: size('circle-thickness', headlessProgressSize.circleThickness),
      gap: size('gap', headlessProgressSize.gap),
    };
    const { diameter, width, gap } = this.circle;
    if (circle.diameter !== diameter || circle.width !== width || circle.gap !== gap) {
      this.circle = circle;
      this.requestUpdate();
    }
  }

  willUpdate() { this.behavior.configure({ value: this.value ?? null, max: this.max }); }

  updated() {
    super.updated();
    const { fraction } = this.behavior;
    this.internals.ariaValueNow = fraction === null ? null : String(Math.round(fraction * 100));
  }

  render() {
    const { fraction } = this.behavior;
    const state = fraction === null ? 'indeterminate' : fraction === 0 ? 'empty' : fraction === 1 ? 'complete' : '';
    return this.variant === 'circular' ? this.round(fraction, state) : html`<div part="bar" class=${state}>
      <div part="active" style="flex-grow: ${fraction ?? 1}"></div>
      <div part="track" style="flex-grow: ${1 - (fraction ?? 0)}"></div></div>`;
  }

  private round(fraction: number | null, state: string) {
    const { diameter, width, gap } = this.circle;
    const center = diameter / 2, r = (diameter - width) / 2;
    // In percent of the circumference. The round ends extend beyond a line by half of its width.
    const space = gap ? ((gap + width) / (2 * Math.PI * r)) * 100 : 0;
    const done = (fraction ?? .25) * 100;
    const line = (part: string, from: number, length: number) => (length > 0 ? svg`<circle part=${part} cx=${center} cy=${center} r=${r} fill="none"
      stroke-width=${width} stroke-linecap="round" pathLength="100" stroke-dasharray="${length} 100" stroke-dashoffset=${-from}></circle>` : nothing);
    return html`<svg part="circle" class=${state} viewBox="0 0 ${diameter} ${diameter}" aria-hidden="true">
      ${space && done ? line('track', done + space, 100 - done - 2 * space) : line('track', 0, 100)}
      ${line('active', 0, done === 100 ? 100 : done)}</svg>`;
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    progress: { };
  }
}
