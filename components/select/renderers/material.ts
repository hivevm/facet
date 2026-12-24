import { LitElement, css, html, nothing } from 'lit';
import design from '../spec/design.json';
import { SelectBehavior, type SelectOption } from '../behavior';
import { color, fieldStyles, px } from '../../shared/field';

const d = design.sizes.default;
const { menu } = design.variants;

/** Reads its options from <option> and <optgroup> children. */
export class H5Select extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    variant: { reflect: true },
    label: {},
    supporting: {},
    error: {},
    value: {},
    required: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
  };
  declare variant: 'filled' | 'outlined';
  declare label: string;
  declare supporting: string;
  /** Own error message. Shown immediately, makes the select invalid until it is cleared. */
  declare error: string;
  declare value: string;
  declare required: boolean;
  declare disabled: boolean;

  private internals = this.attachInternals();
  private behavior = new SelectBehavior((reaction) => {
    this.value = this.behavior.state.value;
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  });
  private observer = new MutationObserver(() => this.readOptions());

  constructor() {
    super();
    this.variant = 'filled';
    this.label = '';
    this.supporting = '';
    this.error = '';
    this.value = '';
    this.required = false;
    this.disabled = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, subtree: true, characterData: true, attributeFilter: ['value', 'label', 'disabled'] });
    this.readOptions();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
    this.behavior.close();
  }

  private readOptions() {
    this.push();
    this.behavior.configure({
      options: [...this.querySelectorAll('option')].map((o) => {
        const group = o.closest('optgroup');
        return { value: o.value, label: o.label, group: group?.label ?? '', disabled: o.disabled || !!group?.disabled };
      }),
    });
  }

  /** Properties to behavior. */
  private push() {
    const s = this.behavior.state;
    if (s.value !== this.value || s.required !== this.required || s.disabled !== this.disabled || s.customError !== this.error) {
      this.behavior.configure({ value: this.value, required: this.required, disabled: this.disabled, customError: this.error });
    }
  }

  willUpdate() { this.push(); }

  updated() {
    const problem = this.disabled ? '' : this.behavior.problem;
    this.internals.setFormValue(this.value);
    this.internals.setValidity(problem ? { customError: true } : {}, problem, this.find('control'));

    const { open, active } = this.behavior.state;
    const list = this.find('menu');
    if (this.isConnected && open !== list.matches(':popover-open')) list.togglePopover(open);
    const item = open && this.renderRoot.querySelector<HTMLElement>(`#option-${active}`);
    if (!item) return;
    // Not scrollIntoView: that would also scroll the page.
    const top = item.offsetTop - d.menuPadding, bottom = item.offsetTop + item.offsetHeight + d.menuPadding;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  }

  formResetCallback() { this.behavior.reset(this.getAttribute('value') ?? ''); }

  private find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part="${name}"]`)!; }

  render() {
    const { error, open, active, options } = this.behavior.state;
    const text = error || this.supporting;
    const selected = options[this.behavior.selected];
    const groups = options.map((o) => o.group).filter((g, i, all) => i === 0 || g !== all[i - 1]);
    let index = 0;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${selected?.label ? 'populated' : ''}" @click=${() => this.act(() => this.behavior.toggle())}>
        <div part="control" class="control" role="combobox" tabindex=${this.disabled ? -1 : 0}
          aria-haspopup="listbox" aria-controls="menu" aria-expanded=${open} aria-activedescendant=${open ? `option-${active}` : nothing}
          aria-labelledby="label" aria-describedby="support" aria-required=${this.required} aria-invalid=${!!error} aria-disabled=${this.disabled}
          @keydown=${this.onKey} @blur=${() => this.behavior.commit()}><span>${selected?.label}</span></div>
        <span part="label" id="label">${this.label}${this.required ? ' *' : ''}</span>
        <svg part="icon" viewBox="0 0 24 24" aria-hidden="true"><path d=${open ? 'M7 14l5-5 5 5z' : 'M7 10l5 5 5-5z'}></path></svg>
      </div>
      <div part="menu" id="menu" role="listbox" aria-labelledby="label" popover="manual" @mousedown=${(e: Event) => e.preventDefault()}>
        ${groups.map((group) => {
          const items = [];
          while (index < options.length && options[index]!.group === group) items.push(this.item(options[index]!, index++));
          return group ? html`<div role="group" aria-label=${group}><div part="group" aria-hidden="true">${group}</div>${items}</div>` : items;
        })}
      </div>
      <div part="support" id="support" class="${error ? 'error' : ''} ${text || this.required ? '' : 'empty'}" aria-live="polite">${text}</div>`;
  }

  private item(option: SelectOption, index: number) {
    return html`<div part="option" id="option-${index}" role="option" class=${index === this.behavior.state.active ? 'active' : ''}
      aria-selected=${index === this.behavior.selected} aria-disabled=${option.disabled}
      @click=${() => this.act(() => this.behavior.select(index))}>${option.label}</div>`;
  }

  /** Runs an action with the current properties, even if they were set just before. */
  private act(action: () => void) {
    this.push();
    action();
  }

  private onKey(e: KeyboardEvent) {
    if (e.isComposing) return;
    this.push();
    const b = this.behavior;
    const { open } = b.state;
    const keys: Record<string, () => void> = {
      Home: () => { b.open(); b.move(-Infinity); },
      End: () => { b.open(); b.move(Infinity); },
      ...(open ? {
        ArrowDown: () => b.move(1), ArrowUp: () => (e.altKey ? b.select() : b.move(-1)),
        PageDown: () => b.move(10), PageUp: () => b.move(-10),
        Enter: () => b.select(), ' ': () => b.select(), Tab: () => b.select(), Escape: () => b.close(),
      } : { ArrowDown: () => b.open(), ArrowUp: () => b.open(), Enter: () => b.open(), ' ': () => b.open() }),
    };
    const typed = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key !== ' ' || b.searching());
    const action = typed ? () => b.search(e.key) : Object.hasOwn(keys, e.key) ? keys[e.key] : undefined;
    if (!action) return;
    action();
    if (e.key === 'Tab') return; // The focus moves on.
    e.preventDefault();
    e.stopPropagation();
  }

  static styles = [fieldStyles(d, design.variants), css`
    [part="field"] { anchor-name: --field; cursor: pointer; }
    :host([disabled]) [part="field"] { cursor: default; }
    .control { display: flex; align-items: center; padding-right: ${px(d.iconPadding + d.icon + 4)}; user-select: none; }
    .control span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    [part="label"] { max-width: calc(100% - ${px(d.padding + d.iconPadding + d.icon)}); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    [part="icon"] {
      position: absolute; top: 50%; right: ${px(d.iconPadding)}; width: ${px(d.icon)}; height: ${px(d.icon)};
      transform: translateY(-50%); pointer-events: none; fill: var(--md-sys-color-on-surface-variant);
    }
    .error [part="icon"] { fill: var(--md-sys-color-error); }
    [part="support"].empty { display: none; }

    /* The height limit leaves enough room either below or above the field. */
    [part="menu"] {
      position-anchor: --field; position-area: block-end span-inline-end; justify-self: start;
      position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
      box-sizing: border-box; inset: auto; margin: 0; border: 0; padding: ${px(d.menuPadding)} 0; overflow-y: auto;
      min-width: anchor-size(width); max-width: calc(100vw - 16px); max-height: min(${px(d.menuMaxHeight)}, 50dvh - ${px(d.height / 2)});
      border-radius: ${px(d.radius)}; background: ${color(menu.container)}; color: ${color(menu.text)};
      box-shadow: 0 1px 2px rgb(0 0 0 / .3), 0 2px 6px 2px rgb(0 0 0 / .15);
      font-size: ${px(d.itemFontSize)}; font-weight: 500; text-align: left;
    }
    [part="option"], [part="group"] { display: flex; align-items: center; padding: 0 ${px(d.itemPadding)}; white-space: nowrap; }
    [part="option"] { position: relative; height: ${px(d.itemHeight)}; cursor: pointer; }
    [part="group"] { height: 32px; font-size: ${px(d.labelSize)}; color: var(--md-sys-color-on-surface-variant); }
    [part="option"][aria-selected="true"] { background: ${color(menu.selected)}; color: ${color(menu.selectedText)}; }
    [part="option"][aria-disabled="true"] { cursor: default; opacity: .38; }
    [part="option"]::after { content: ""; position: absolute; inset: 0; background: currentColor; opacity: 0; }
    [part="option"]:not([aria-disabled="true"]):hover::after { opacity: .08; }
    [part="option"].active::after { opacity: .1; }
    @media (forced-colors: active) {
      [part="menu"] { border: 1px solid CanvasText; }
      [part="option"].active { outline: 2px solid Highlight; outline-offset: -2px; }
    }
  `];
}

customElements.define('h5-select', H5Select);
