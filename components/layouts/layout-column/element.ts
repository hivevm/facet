/**
 * Binding of the column layout: a free area whose children the layout manager column arranges
 * (CMP-column-layout-by-attribute). It has no state, so no behavior of its own: the manager is
 * shared/layouts/column.ts. The entry of the installed design changes nothing of it.
 */
import { html } from 'lit';
import { FacetElement } from '../../shared/facet-element';
import { layouts } from '../../shared/layout';
import { LayoutArea } from '../../shared/layout-area';
import { column } from '../../shared/layouts/column';
import { layoutColumnHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

// Now a container takes it with layout="column" (CMP-layout-on-any-element §2).
layouts.add(column);

/** As wide as the element around it, and as high as its items unless it is given a height. */
export abstract class LayoutColumnElement extends FacetElement {
  protected static readonly component = 'layout-column';
  declare protected readonly designIcon: DesignIcon<'layout-column'>;
  /** Without a design. An entry of the installed design has the same styles. */
  static styles = layoutColumnHeadless;

  private readonly area = new LayoutArea(this, () => column.name, true);

  render() { return html`<div part="container" class=${this.area.className}><slot></slot></div>`; }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'layout-column': { };
  }
}
