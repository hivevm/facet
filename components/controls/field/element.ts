/**
 * Binding of the general field: creates the component of its type as its child in the page, and
 * passes its properties on. What the component does, its form value, keyboard and ARIA, stays with
 * it. It imports none of them, and a design gives it nothing, so it names no component
 * (CMP-field-by-type).
 */
import { html, type LitElement, type PropertyDeclaration, type PropertyDeclarations } from 'lit';
import { FacetElement } from '../../shared/facet-element';
import { allowed, emptied, equal, grouped, read, startsWithText, typeInfo, written, type FieldOption, type FieldType, type Properties, type Range, type TypeInfo } from './behavior';
import { fieldHeadless } from './frame';

export type { FieldOption, FieldType, Range };

/** The value of a field, of the kind its type has. */
export type FieldValue = string | string[] | Range | File | File[] | null;
/** The component inside: a field, an area or a select. */
export type FieldControl = LitElement & { label: string; supporting: string; error: string; required: boolean; disabled: boolean };

const isFile = (value: unknown) => value instanceof File;
/** A component by the names of its properties, as the behavior reads and writes them. */
const named = (control: FieldControl) => control as unknown as Properties;

export abstract class GeneralFieldElement extends FacetElement {
  static styles = fieldHeadless;
  static properties: PropertyDeclarations = {
    type: {},
    name: {},
    label: {},
    supporting: {},
    error: {},
    required: { type: Boolean },
    disabled: { type: Boolean },
    value: { noAccessor: true },
    options: { attribute: false },
    settings: { attribute: false },
  };
  /** Which component it creates. Without one, a text field. */
  declare type: FieldType;
  /** Name of the value in the form. */
  declare name: string;
  declare label: string;
  declare supporting: string;
  /** Own error message, as the component has it. */
  declare error: string;
  declare required: boolean;
  declare disabled: boolean;
  /** The options of a type that offers some. Their labels are text. */
  declare options: readonly FieldOption[];
  /**
   * The other properties of the component, such as `{ min: 0 }`. What it does not declare is
   * ignored, as settings may come from data.
   */
  declare settings: Readonly<Record<string, unknown>>;

  private created: FieldControl | null = null;
  private info?: TypeInfo;
  /** Set once it was in a page: before, it creates nothing. */
  private started = false;
  /** The value the application set last. Undefined: none yet. */
  private given: unknown;
  /** What the component made of it. While it still has that, the value given counts. */
  private made: unknown;
  /** What the settings replaced in the component. */
  private replaced = new Map<string, unknown>();
  /** The options and groups written into the component. */
  private optionElements: Element[] = [];

  constructor() {
    super();
    this.type = 'text';
    this.name = '';
    this.label = '';
    this.supporting = '';
    this.error = '';
    this.required = false;
    this.disabled = false;
    this.options = [];
    this.settings = {};
  }

  /** The component itself, for what is not passed on. Null while there is none. */
  get control(): FieldControl | null { return this.created; }

  /** The value of the component as it is now, before there is one the value it will get. */
  get value(): FieldValue {
    if (this.created && this.info) return read(this.info.kind, named(this.created)) as FieldValue;
    const info = typeInfo(this.type);
    if (!info) return null;
    const { kind } = info, settings = { multiple: this.settings?.multiple };
    return read(kind, { ...settings, ...written(kind, this.given, settings, isFile) ?? emptied(kind, settings) }) as FieldValue;
  }
  set value(value: FieldValue) {
    this.given = value ?? null;
    this.giveValue();
    this.made = this.current;
  }

  /** The value of the component, by its kind. */
  private get current(): unknown { return this.created && this.info ? read(this.info.kind, named(this.created)) : undefined; }

  focus(options?: FocusOptions) { this.created?.focus(options); }

  connectedCallback() {
    super.connectedCallback();
    if (this.started) return;
    this.started = true;
    // A copy of the element, made by cloneNode(), brings a copy of its component.
    this.replaceChildren();
    this.place();
  }

  /** Lit calls this from the setter of every property, at once: so does the component get it. */
  requestUpdate(name?: PropertyKey, oldValue?: unknown, options?: PropertyDeclaration, ...rest: unknown[]) {
    super.requestUpdate(name, oldValue, options, ...rest);
    if (!this.started || typeof name !== 'string') return;
    if (name === 'type') this.place();
    else this.pass(name);
  }

  attributeChangedCallback(name: string, old: string | null, value: string | null) {
    super.attributeChangedCallback(name, old, value);
    if (name === 'value') this.passInitial();
  }

  /** Creates the component of the type, in place of one of another type. */
  private place() {
    const info = typeInfo(this.type);
    if (info && this.created && this.info === info) return;
    this.discard();
    this.info = info;
    if (!info) { console.error(`h5-field: there is no type "${this.type}"`); return; }
    if (!customElements.get(info.tag)) {
      // The application has not imported it, or not yet (§4).
      void customElements.whenDefined(info.tag).then(() => { if (this.info === info) this.place(); });
      return;
    }
    const control = document.createElement(info.tag) as FieldControl;
    this.created = control;
    this.made = this.current;
    for (const name of ['name', 'label', 'supporting', 'error', 'required', 'disabled', 'options', 'settings']) this.pass(name);
    this.passInitial();
    this.giveValue();
    this.append(control);
    this.made = this.current;
  }

  /** Removes the component. Its value stays, for the one that comes after it. */
  private discard() {
    if (!this.created || !this.info) return;
    this.keepOwn();
    this.created.remove();
    this.created = null;
    this.replaced.clear();
    this.optionElements = [];
  }

  /** A value of its own, such as what the user entered, takes the place of the one given. */
  private keepOwn() { if (this.created && !equal(this.current, this.made)) this.given = this.current; }

  /** Passes one property on. */
  private pass(name: string) {
    const control = this.created;
    if (!control) return;
    if (name === 'label' || name === 'supporting' || name === 'error') control[name] = this[name] ?? '';
    else if (name === 'required' || name === 'disabled') control[name] = !!this[name];
    else if (name === 'name') {
      if (this.name) control.setAttribute('name', this.name); else control.removeAttribute('name');
    } else if (name === 'options') this.writeOptions(control);
    else if (name === 'settings') {
      this.keepOwn();
      this.applySettings(control);
      this.passInitial();
      this.giveValue();
      this.made = this.current;
    }
  }

  /** The attribute `value`, to which a reset of the form returns. */
  private passInitial() {
    if (!this.created || !this.info) return;
    const { kind } = this.info, control = named(this.created);
    const value = startsWithText(kind, control) ? this.getAttribute('value') : null, before = this.current;
    if (value === this.created.getAttribute('value')) return;
    if (value === null) this.created.removeAttribute('value'); else this.created.setAttribute('value', value);
    // The attribute is only the initial value: the component keeps the one it has.
    Object.assign(control, written(kind, before, control, isFile));
  }

  private giveValue() {
    if (!this.created || !this.info || this.given === undefined) return;
    const { kind } = this.info, control = named(this.created);
    const properties = written(kind, this.given, control, isFile) ?? emptied(kind, control);
    // The same value again would drop what the user is typing.
    if (!equal(this.current, read(kind, { multiple: control.multiple, ...properties }))) Object.assign(control, properties);
  }

  private applySettings(control: FieldControl) {
    const declared = (control.constructor as typeof LitElement).elementProperties, all = named(control);
    const settings = allowed(this.settings, (name) => declared.has(name) && !declared.get(name)!.state);
    for (const [name, before] of this.replaced) if (!Object.hasOwn(settings, name)) { all[name] = before; this.replaced.delete(name); }
    for (const [name, value] of Object.entries(settings)) {
      if (!this.replaced.has(name)) this.replaced.set(name, all[name]);
      all[name] = value;
    }
  }

  /** The options as elements, their labels as text (§5). Other children of the component stay. */
  private writeOptions(control: FieldControl) {
    for (const element of this.optionElements) element.remove();
    this.optionElements = grouped(this.options).flatMap(({ group, options }) => {
      const elements = options.map(({ value, label, disabled }) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = label;
        option.disabled = disabled;
        return option;
      });
      if (!group) return elements;
      const parent = document.createElement('optgroup');
      parent.label = group;
      parent.append(...elements);
      return [parent];
    });
    control.append(...this.optionElements);
    // Set anew, a property makes the component look at its options in this task.
    this.pass('required');
  }

  render() { return html`<slot></slot>`; }
}
