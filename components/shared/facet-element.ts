/**
 * Common binding of every component, whatever its category: reports reactions as events and, for
 * components in a form, gives the form their value and validity. The categories add to it:
 * control-element.ts for controls, view-element.ts for views.
 */
import { LitElement, adoptStyles, nothing, type CSSResultOrNative, type PropertyDeclaration, type PropertyValues } from 'lit';
import { type AriaTarget, HOST_ARIA, applyHostAria, clearHostAria } from './aria';
import { designs, type DesignEntry, type DesignOption } from './design';

/** Whether two lists of values are equal, in the same order. */
export const same = <T>(a: readonly T[], b: readonly T[]) => a.length === b.length && a.every((v, i) => v === b[i]);

/**
 * The styles a subclass adds to those of its binding, the class that names the component, or
 * undefined for a look of its own, whose styles do not include all of the binding's. A function
 * and not a static method, so that no static of a subclass can shadow it.
 */
function added(element: { readonly elementStyles: CSSResultOrNative[] }): CSSResultOrNative[] | undefined {
  let binding = element;
  while (!Object.hasOwn(binding, 'component')) binding = Object.getPrototypeOf(binding);
  const own = element.elementStyles, base = binding.elementStyles;
  return base.every((s) => own.includes(s)) ? own.filter((s) => !base.includes(s)) : undefined;
}

/** A text property without null: removing its attribute empties it. */
export const TEXT: PropertyDeclaration<string> = { converter: (value) => value ?? '' };

/** The fields of an entry, read by name. */
const named = (fields: unknown) => fields as Readonly<Record<string, unknown>> | undefined;

export abstract class FacetElement extends LitElement {
  /** Role and states for screen readers and, for components with formAssociated, the form. */
  protected internals = this.attachInternals();
  private syncing = false;
  /**
   * Set once connectedCallback ran: an element that upgrades in the page is connected while its
   * constructor still runs.
   */
  private ready = false;
  /**
   * Watches the ARIA attributes of the element, and the page while an id it names has no element
   * yet (ACC-names-from-page).
   */
  private ariaObserver = new MutationObserver(() => this.requestUpdate());
  private pageObserver?: MutationObserver;
  /**
   * The name of the component's entry in a design (ARCH-framework-and-designs), such as `badge`.
   * Its styles are then those of its entry in the installed design; without one, the static styles
   * of the binding, its headless rendering.
   */
  protected static readonly component?: string;
  /**
   * Values of properties that the component takes where the page sets none, headless. The entry of
   * a design may give others for these properties, and for no other.
   */
  protected static readonly defaults?: Readonly<Record<string, unknown>>;
  /** Stops waiting for a design, while the element waits for one. */
  private stopWaiting?: () => void;
  /** The entry the element draws with, once it has adopted it. */
  private adopted?: DesignEntry;
  /** The properties with a default that the page or a subclass has set, which a default keeps. */
  private setByPage = new Set<string>();
  private takingDefaults = false;

  constructor() {
    super();
    const ctor = this.constructor as typeof FacetElement, name = ctor.component;
    this.takeDefaults(name !== undefined && added(ctor) ? designs.entry(name) : undefined);
  }

  /**
   * Sets each default that nothing has set: the entry's for a property the binding has a default
   * for, else the binding's.
   */
  private takeDefaults(entry?: DesignEntry) {
    const own = (this.constructor as typeof FacetElement).defaults ?? {}, given = named(entry?.defaults) ?? {};
    this.takingDefaults = true;
    try {
      for (const key of Object.keys(own)) if (!this.setByPage.has(key)) (this as Record<string, unknown>)[key] = Object.hasOwn(given, key) ? given[key] : own[key];
    } finally {
      this.takingDefaults = false;
    }
  }

  /**
   * Takes the entry of the installed design instead of the styles of the binding, and after it what
   * a subclass adds, if there is an entry; and the defaults of the entry.
   */
  private adoptDesign(root: ShadowRoot, name: string, extra: CSSResultOrNative[]): boolean {
    const entry = designs.entry(name);
    if (!entry) return false;
    adoptStyles(root, [...[entry.styles].flat(Infinity as 1) as CSSResultOrNative[], ...extra]);
    this.adopted = entry;
    this.takeDefaults(entry);
    this.designAdopted();
    // The icons and options of the entry take effect, also when the design comes later.
    this.requestUpdate();
    return true;
  }

  /**
   * A component in a form gives the form its value and validity as soon as a property is set, as a
   * native control does: a script that sets value and sends the form in the same task sends the new
   * value (ARCH-form-value-at-once). Lit calls this from the setter of every property, at once.
   */
  requestUpdate(name?: PropertyKey, oldValue?: unknown, options?: PropertyDeclaration, ...rest: unknown[]) {
    // @ts-expect-error: further arguments of newer Lit versions are passed on as they are.
    super.requestUpdate(name, oldValue, options, ...rest);
    // Before the fields of FacetElement exist, Lit asks for its first update without a name.
    const own = (this.constructor as typeof FacetElement).defaults;
    if (typeof name === 'string' && own && Object.hasOwn(own, name) && !this.takingDefaults) this.setByPage?.add(name);
    if (name !== undefined && !options?.state) this.syncForm();
  }

  connectedCallback() {
    super.connectedCallback();
    this.ready = true;
    this.ariaObserver.observe(this, { attributes: true, attributeFilter: HOST_ARIA });
    this.syncForm();
    this.takeDesign();
  }

  /**
   * Lit has created the shadow root, but not rendered into it yet. A design installed after the
   * element renders headless until then; a subclass with a look of its own takes no design.
   */
  private takeDesign() {
    const ctor = this.constructor as typeof FacetElement, name = ctor.component, root = this.renderRoot;
    if (name === undefined || this.adopted || !(root instanceof ShadowRoot)) return;
    const extra = added(ctor);
    if (!extra || this.adoptDesign(root, name, extra)) return;
    this.stopWaiting ??= designs.onInstall(() => {
      this.stopWaiting?.();
      this.stopWaiting = undefined;
      this.adoptDesign(root, name, extra);
    });
  }

  /**
   * Called when the element adopts the entry of a design, also one installed later: a binding that
   * measures what it renders measures again here.
   */
  protected designAdopted(): void {}

  /**
   * An icon of the installed design by its meaning, or nothing headless and where it has none. It
   * takes no name until the binding declares the names of its component, `DesignIcon<'<name>'>`.
   */
  protected readonly designIcon: (name: never) => unknown = (name: string) => {
    const icons = named(this.adopted?.icons);
    return icons && Object.hasOwn(icons, name) ? icons[name] : nothing;
  };

  /**
   * A choice of the installed design, or the binding's own where it makes none. It takes no name
   * until the binding declares the options of its component, `DesignOption<'<name>'>`.
   */
  protected readonly option: DesignOption<never> = (name: string, own: unknown) => {
    const options = named(this.adopted?.options);
    return (options && Object.hasOwn(options, name) ? options[name] : own) as never;
  };

  disconnectedCallback() {
    super.disconnectedCallback();
    this.ariaObserver.disconnect();
    this.watchPage(false);
    this.stopWaiting?.();
    this.stopWaiting = undefined;
  }

  /**
   * Properties to the behavior (willUpdate), then value and validity to the form (formState). Only
   * in a form-associated component that is connected.
   */
  private syncForm() {
    if (this.syncing || !this.ready || !this.isConnected || !(this.constructor as { formAssociated?: boolean }).formAssociated) return;
    this.syncing = true;
    try {
      this.willUpdate(new Map() as PropertyValues);
      this.formState();
    } finally {
      this.syncing = false;
    }
  }

  /**
   * Takes several properties over from the behavior, which then reach the form as one change. Set
   * one by one, the first would pass the old value of the next back to the behavior.
   */
  protected together(take: () => void) {
    const { syncing } = this;
    this.syncing = true;
    try {
      take();
    } finally {
      this.syncing = syncing;
    }
    this.syncForm();
  }

  /**
   * Value and validity of a component in a form, see submit and validate. After every update, and
   * at once when a property is set.
   */
  protected formState() {}

  /**
   * The controls in the shadow root that take the name and description given to the element in the
   * page, through aria-label, aria-labelledby, aria-describedby and aria-description
   * (ACC-names-from-page). None by default: then the element itself is the control.
   */
  protected ariaTargets(): AriaTarget[] {
    return [];
  }

  protected update(changed: PropertyValues) {
    clearHostAria(this);
    super.update(changed);
  }

  updated(changed: PropertyValues = new Map()) {
    super.updated(changed);
    this.formState();
    const targets = this.ariaTargets();
    this.watchPage(targets.length > 0 && applyHostAria(this, targets));
  }

  /**
   * Applies the ARIA again when the page changes, as long as an id named by the element has no
   * element yet.
   */
  private watchPage(on: boolean) {
    if (!on) {
      this.pageObserver?.disconnect();
      this.pageObserver = undefined;
    } else if (!this.pageObserver) {
      this.pageObserver = new MutationObserver(() => this.requestUpdate());
      this.pageObserver.observe(this.getRootNode(), { childList: true, subtree: true, attributes: true, attributeFilter: ['id'] });
    }
  }

  /**
   * Reports a reaction of the behavior as an event that bubbles and leaves shadow roots, as those
   * of native controls. Nothing without one.
   */
  protected emit(reaction?: string | null) {
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  }

  /**
   * Value of the component in its form, as with native controls under the attribute name. Several
   * values are an entry each, then nothing is sent without a name or without values.
   */
  protected submit(value: string | File | null | readonly (string | File)[]) {
    if (!Array.isArray(value)) {
      this.internals.setFormValue(value as string | File | null);
      return;
    }
    const name = this.getAttribute('name') ?? '', data = new FormData();
    for (const entry of value) data.append(name, entry);
    this.internals.setFormValue(name && value.length ? data : null);
  }

  /**
   * Validity in the form: invalid with the text of a problem, valid without one. anchor: where the
   * browser shows the text.
   */
  protected validate(problem: string, anchor?: HTMLElement | null, flags: ValidityStateFlags = { customError: true }) {
    this.internals.setValidity(problem ? flags : {}, problem, anchor ?? undefined);
  }
}
