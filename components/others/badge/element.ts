/**
 * Binding of the badge: properties, semantics and the markup that carries them. The entry of the
 * installed design adds the look; without one, the badge renders headless.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { BadgeBehavior } from './behavior';
import { FacetElement } from '../../shared/facet-element';
import { badgeHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

/** Surrounds the element it belongs to, usually an icon. Without one, it stands in the text. */
export abstract class BadgeElement extends FacetElement {
  protected static readonly component = 'badge';
  declare protected readonly designIcon: DesignIcon<'badge'>;
  /** Without a design: the headless badge. An entry of the installed design replaces it. */
  static styles = badgeHeadless;

  static properties: PropertyDeclarations = {
    value: {},
    max: { type: Number },
    label: {},
    attached: { type: Boolean, state: true },
  };
  /** Without a value there is no badge, an empty one is a dot. */
  declare value: string | number | null;
  declare max: number;
  /** For screen readers instead of the value, for example "3 new messages". */
  declare label: string;
  declare attached: boolean;

  protected behavior = new BadgeBehavior();

  constructor() {
    super();
    this.value = null;
    this.max = 999;
    this.label = '';
    this.attached = false;
  }

  willUpdate() { this.behavior.configure({ value: this.value == null ? null : String(this.value), max: this.max }); }

  render() {
    const { size, text } = this.behavior;
    return html`<slot @slotchange=${this.onSlot}></slot>${size === 'none' ? nothing : html`<span part="badge ${size}" class=${this.attached ? 'attached' : ''}
      role=${this.label ? 'img' : nothing} aria-label=${this.label || nothing} aria-hidden=${!this.label && !text ? 'true' : nothing}>${text}</span>`}`;
  }

  private onSlot(e: Event) { this.attached = (e.target as HTMLSlotElement).assignedElements().length > 0; }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    badge: { };
  }
}
