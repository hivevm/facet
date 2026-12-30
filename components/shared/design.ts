/**
 * The design plugin (ARCH-framework-and-designs): an application installs one design once, and every
 * component that has moved to the plugin takes its entry from that design. Without a design, or
 * without an entry, a component renders headless, with the styles of its binding.
 */
import type { CSSResultGroup } from 'lit';

/** What a design gives one component. */
export interface DesignEntry {
  /** The styles of the component in the design, its frame with the sizes of the design included. */
  readonly styles: CSSResultGroup;
  /**
   * Values of properties that the component takes where the page sets none, such as the variant
   * of the button, where the design's differ from the binding's
   * (DSGN-designs-share-one-interface §3). Only the properties that the binding has a default for
   * take one; the entry cannot set any other, such as a state.
   */
  readonly defaults?: Readonly<Record<string, unknown>>;
  /**
   * The icons of the design that the binding names by their meaning, such as `check` of the
   * checkbox: the content of an `<svg>` with the box 24 × 24 that the binding renders. Without
   * one, the binding draws no icon (ARCH-framework-and-designs §5).
   */
  readonly icons?: Readonly<Record<string, unknown>>;
  /**
   * The choices of the design that the binding asks for by name, such as the sizes of the circle of
   * the progress. Without one, the binding takes its own.
   */
  readonly options?: Readonly<Record<string, unknown>>;
}

/**
 * A design: an entry per component, by the name its binding gives as `static component`, mostly the
 * name of its folder, such as `badge`; the entry list gives three, `entry-list`, `entry` and
 * `entry-group`. An application
 * replaces an entry by composing a new object, as `{ ...material, badge: myBadge }`.
 */
export type Design = Readonly<Record<string, DesignEntry>>;

/** Holds the design of an application. The framework has one, `designs`. */
export class DesignRegistry {
  private installed?: Design;
  private readonly listeners = new Set<() => void>();

  /**
   * Installs the design. The same design again does nothing, so that every entry point of a design
   * may install it. Another design fails: an application has one.
   */
  install(design: Design) {
    if (this.installed === design) return;
    if (this.installed) throw new Error('facet: another design is installed; an application installs one design once');
    this.installed = design;
    for (const listener of [...this.listeners]) listener();
  }

  /** The entry of a component in the installed design, if there is one. */
  entry(component: string): DesignEntry | undefined { return this.installed?.[component]; }

  /** Calls back once a design is installed. Returns the function that stops it. */
  onInstall(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }
}

export const designs = new DesignRegistry();

/** Installs the design of the application, once. */
export const install = (design: Design) => designs.install(design);
