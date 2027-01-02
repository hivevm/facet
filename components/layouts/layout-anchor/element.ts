/**
 * Binding of the anchor layout: a free area whose children the layout manager anchor arranges
 * (CMP-anchor-layout-with-size). It has no state, so no behavior of its own: the manager is
 * shared/layouts/anchor.ts. The entry of the installed design changes nothing of it.
 */
import { html } from 'lit';
import { FacetElement } from '../../shared/facet-element';
import { layouts } from '../../shared/layout';
import { LayoutArea } from '../../shared/layout-area';
import { anchor } from '../../shared/layouts/anchor';
import { layoutAnchorHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

// Now a container takes it with layout="anchor" (CMP-layout-on-any-element §2).
layouts.add(anchor);

/** Fills the element around it, which needs a height: its items give it none. */
export abstract class LayoutAnchorElement extends FacetElement {
  protected static readonly component = 'layout-anchor';
  declare protected readonly designIcon: DesignIcon<'layout-anchor'>;
  /** Without a design. An entry of the installed design has the same styles. */
  static styles = layoutAnchorHeadless;

  private readonly area = new LayoutArea(this, () => anchor.name);

  render() { return html`<div part="container" class=${this.area.className}><slot></slot></div>`; }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'layout-anchor': { };
  }
}
