/**
 * Common binding of the views, components/views: components that show a set of data, such as list,
 * tree and data table, in which one or several entries are selected. value is the first selected
 * entry, values all of them.
 */
import { LitElement, type PropertyDeclarations } from 'lit';
import { FacetElement, same } from './facet-element';
import { Texts } from './texts';

export { same };

export abstract class ViewElement extends FacetElement {
  /** The focus goes to the part with the entries inside. */
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    label: {},
    value: {},
    values: { attribute: false },
    disabled: { type: Boolean, reflect: true },
  };
  /** Name of the view, shown above it. Without it, the view needs an aria-label. */
  declare label: string;
  /** Value of the first selected entry. Setting it selects this entry only. */
  declare value: string;
  /** Values of all selected entries. */
  declare values: string[];
  declare disabled: boolean;

  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);
  /** value as the behavior last gave it. A different one was set by the application. */
  private given = '';

  constructor() {
    super();
    this.label = '';
    this.value = '';
    this.values = [];
    this.disabled = false;
  }

  /** Selection of the behavior to the properties. */
  protected showSelection(values: readonly string[], value: string) {
    if (!same(this.values, values)) this.values = [...values];
    this.value = this.given = value;
  }

  /**
   * Before the properties go to the behavior: a value that the application set replaces the values.
   */
  protected takeValue() {
    if (this.value !== this.given) this.values = this.value ? [this.value] : [];
  }
}
