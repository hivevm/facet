/**
 * Binding of the row: a flex container around the children, which stay in the page. Its styles
 * split the width, see frame.ts. A design gives it nothing, so it names no component
 * (CMP-row-with-columns-attribute §2).
 */
import { html, type PropertyDeclarations, type PropertyValues } from 'lit';
import { FacetElement } from '../../shared/facet-element';
import { RowBehavior } from './behavior';
import { rowHeadless } from './frame';

export type RowAlign = 'start' | 'center' | 'end';
export type RowJustify = RowAlign | 'around' | 'between' | 'evenly';

export abstract class RowElement extends FacetElement {
  static styles = rowHeadless;

  static properties: PropertyDeclarations = {
    align: { reflect: true },
    justify: { reflect: true },
    gap: { reflect: true },
  };
  /** Where the children stand in the height of their line. Without it, they are as high as it. */
  declare align: RowAlign | null;
  /** Where the children of a line stand that is not full. Without it, at the start. */
  declare justify: RowJustify | null;
  /** The distance between two lines, a number in pixels or a length of CSS. */
  declare gap: string | number | null;

  protected behavior = new RowBehavior();

  constructor() {
    super();
    this.align = null;
    this.justify = null;
    this.gap = null;
  }

  willUpdate() { this.behavior.configure({ gap: this.gap == null ? null : String(this.gap) }); }

  render() { return html`<div part="row"><slot></slot></div>`; }

  updated(changed?: PropertyValues) {
    super.updated(changed);
    // Through the object model, which a strict Content Security Policy allows.
    this.renderRoot.querySelector<HTMLElement>('[part="row"]')!.style.rowGap = this.behavior.lineGap;
  }
}
