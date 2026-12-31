/**
 * Binding of the tag: properties, semantics and the markup that carries them. The entry of the
 * installed design draws it; without one, it renders headless.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { TagBehavior } from './behavior';
import { FacetElement } from '../../shared/facet-element';
import { tagHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

/**
 * A short label, fully rounded, with a dot of color for a state. Not a control: no focus, no role.
 */
export abstract class TagElement extends FacetElement {
  protected static readonly component = 'tag';
  declare protected readonly designIcon: DesignIcon<'tag'>;
  /** Without a design: the headless tag. An entry of the installed design replaces it. */
  static styles = tagHeadless;
  static properties: PropertyDeclarations = {
    tone: { reflect: true },
    active: { type: Boolean, reflect: true },
    label: {},
  };
  /** neutral, accent, success, warning or error. Without one, there is no dot. */
  declare tone: string | null;
  /** A state that is going on: the dot pulses, without motion it keeps a ring. */
  declare active: boolean;
  /**
   * Read instead of the text, where the text alone does not say the state, for example "Build:
   * failed".
   */
  declare label: string;

  protected behavior = new TagBehavior();

  constructor() {
    super();
    this.tone = null;
    this.active = false;
    this.label = '';
  }

  willUpdate() { this.behavior.configure({ tone: this.tone, active: this.active }); }

  render() {
    const { variant, dot, pulsing } = this.behavior;
    return html`<span part="tag ${variant}">${dot ? html`<span part="dot${pulsing ? ' active' : ''}" aria-hidden="true"></span>` : nothing}<span
      part="label" aria-hidden=${this.label ? 'true' : nothing}><slot></slot></span>${this.label ? html`<span class="read">${this.label}</span>` : nothing}</span>`;
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    tag: { };
  }
}
