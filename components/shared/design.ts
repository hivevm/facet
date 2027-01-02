/**
 * The design plugin (ARCH-framework-and-designs): an application installs one design once, and
 * every component takes its entry from that design. Without a design, or without an entry, a
 * component renders headless, with the styles of its binding.
 */
import type { CSSResultGroup } from 'lit';

/**
 * What a component lets a design give it: the names of the properties it takes a default for, the
 * names of its icons, and the type of its options. Each component declares its own.
 */
export interface EntryKinds { defaults?: string; icons?: string; options?: object }

/**
 * The components a design may hold an entry for, by the name of the tag without `h5-`. Each
 * component adds itself in its own folder, by declaration merging (ARCH-design-entry-shape §2), and
 * so may a component of an application:
 *
 *     declare module '@hivevm/facet/design' {
 *       interface Components { 'my-card': { icons: 'close' } }
 *     }
 */
export interface Components {}

// The declarations of the components of the framework, each in its own folder. Only their types are
// read, so that a design that imports this file knows every component; the code stays apart.
import type {} from '../controls/button/element';
import type {} from '../controls/icon-button/element';
import type {} from '../containers/dialog/element';
import type {} from '../containers/tabs/element';
import type {} from '../widgets/breadcrumbs/element';
import type {} from '../widgets/entry-list/element';
import type {} from '../controls/badge/element';
import type {} from '../controls/chip/element';
import type {} from '../widgets/menu/element';
import type {} from '../widgets/snackbar/element';
import type {} from '../controls/tag/element';
import type {} from '../widgets/theme-editor/element';
import type {} from '../layouts/layout-anchor/element';
import type {} from '../layouts/layout-column/element';
import type {} from '../widgets/tooltip/element';
import type {} from '../controls/area-checkbox/element';
import type {} from '../controls/area-chip/element';
import type {} from '../controls/area-file/element';
import type {} from '../controls/area-radio/element';
import type {} from '../controls/area-text/element';
import type {} from '../controls/checkbox/element';
import type {} from '../controls/field-color/element';
import type {} from '../controls/field-date-range/element';
import type {} from '../controls/field-date/element';
import type {} from '../controls/field-file/element';
import type {} from '../controls/field-number/element';
import type {} from '../controls/field-option/element';
import type {} from '../controls/field-text/element';
import type {} from '../controls/field-time/element';
import type {} from '../controls/progress/element';
import type {} from '../controls/range-slider/element';
import type {} from '../controls/segmented-button/element';
import type {} from '../controls/select/element';
import type {} from '../controls/slider/element';
import type {} from '../controls/switch/element';
import type {} from '../views/data-table/element';
import type {} from '../views/list/element';
import type {} from '../views/tree/element';

/** The kind F of K, or never where the component declares none. */
type Kind<K, F extends keyof EntryKinds> = K extends { readonly [P in F]: infer T } ? T : never;

/** Names as the keys of an object, or nothing allowed where the component names none. */
type Named<N> = [N] extends [never] ? never : Readonly<{ [K in N & string]?: unknown }>;

/**
 * What a design gives one component of the kinds K. K is invariant, so that an entry of one
 * component is no entry of another whose kinds merely take it in, as an entry kept in a variable
 * would be. An entry spread into a new object is checked by its fields again, so a spread of the
 * entry of another component passes where its names are those of this one too.
 */
export interface DesignEntryOf<in out K> {
  /** The styles of the component in the design, its frame with the sizes of the design included. */
  readonly styles: CSSResultGroup;
  /**
   * Values of properties that the component takes where the page sets none, such as the variant
   * of the button, where the design's differ from the binding's
   * (DSGN-designs-share-one-interface §3). Only the properties that the binding has a default for
   * take one; the entry cannot set any other, such as a state.
   */
  readonly defaults?: Named<Kind<K, 'defaults'>>;
  /**
   * The icons of the design that the binding names by their meaning, such as `check` of the
   * checkbox: the content of an `<svg>` with the box 24 × 24 that the binding renders. Without
   * one, the binding draws no icon (ARCH-framework-and-designs §5).
   */
  readonly icons?: Named<Kind<K, 'icons'>>;
  /**
   * The choices of the design that the binding asks for by name, such as the buttons of a picker.
   * Without one, the binding takes its own.
   */
  readonly options?: [Kind<K, 'options'>] extends [never] ? never : Readonly<Partial<Kind<K, 'options'>>>;
}

/** The entry of the component C, as its declaration in Components types it. */
export type Entry<C extends keyof Components> = DesignEntryOf<Components[C]>;

/**
 * The hook designIcon of the binding of C: it takes only the names of the icons that C declares
 * (ARCH-design-entry-shape §8). A binding declares it on its class, `declare protected readonly
 * designIcon: DesignIcon<'checkbox'>`. A class that it extends and that reads icons itself takes
 * the names it reads, such as `(name: 'clear') => unknown`, so that a component that lacks one
 * does not compile. The wrapping keeps the comparison of two hooks to their names.
 */
export type DesignIcon<C extends keyof Components> =
  [C] extends [unknown] ? (name: Kind<Components[C], 'icons'>) => unknown : never;

/** The options of the component C. */
type Options<C extends keyof Components> = Kind<Components[C], 'options'>;

/**
 * The hook option of the binding of C: it takes only the names of the options that C declares,
 * and the binding's own value of the type of that option, which it returns where the design gives
 * none. A component without options has none to read. Unlike DesignIcon, a narrower hook is not
 * checked against the options a class it extends reads; today no such class reads one.
 */
export type DesignOption<C extends keyof Components> = [Options<C>] extends [never]
  ? (name: never, own: never) => never
  : <N extends keyof Options<C>>(name: N, own: Options<C>[N]) => Options<C>[N];

/**
 * An entry of any component, as the framework reads it. Every Entry is one, so that a function over
 * entries can take it; it names no component, so a design cannot give it in place of an Entry. Its
 * fields are of no type it could stand in for: a record or an object would stand in for any names.
 */
export interface DesignEntry {
  readonly styles: CSSResultGroup;
  readonly defaults?: unknown;
  readonly icons?: unknown;
  readonly options?: unknown;
}

/**
 * A design: an entry per component, by its name in Components, such as `badge`; the entry list
 * gives three, `entry-list`, `entry` and `entry-group`. A name that no component declares fails
 * to compile. An application replaces an entry by composing a new object, as
 * `{ ...material, badge: myBadge }`.
 */
export type Design = { readonly [C in keyof Components]?: Entry<C> };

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
  entry(component: string): DesignEntry | undefined { return this.installed?.[component as keyof Components] as DesignEntry | undefined; }

  /** Calls back once a design is installed. Returns the function that stops it. */
  onInstall(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }
}

export const designs = new DesignRegistry();

/** Installs the design of the application, once. */
export const install = (design: Design) => designs.install(design);
