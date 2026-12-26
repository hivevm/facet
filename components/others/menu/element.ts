/** Binding of the menu: trigger, items, events, focus, keyboard, ARIA and the markup that carries them. A renderer adds the look. */
import { html, type PropertyDeclarations } from 'lit';
import { MenuBehavior } from './behavior';
import { observeOptions, readOptions, type Option } from '../../shared/options';
import { FacetElement } from '../../shared/facet-element';

export interface MenuActionDetail { value: string }

/** Reads its items from <option> and <optgroup> children. The button that opens it is in the slot "trigger". */
export abstract class MenuElement extends FacetElement {
  static properties: PropertyDeclarations = {
    disabled: { type: Boolean, reflect: true },
  };
  declare disabled: boolean;

  protected behavior = new MenuBehavior((reaction, value) => {
    this.requestUpdate();
    // At once: when the action is reported, the menu is closed and the focus is back. A dialog opened by it returns the focus there.
    this.sync();
    if (reaction) this.dispatchEvent(new CustomEvent<MenuActionDetail>(reaction, { detail: { value: value! }, bubbles: true, composed: true }));
  });
  private observer?: MutationObserver;

  constructor() {
    super();
    this.disabled = false;
    this.addEventListener('focusout', (e) => {
      const to = e.relatedTarget as Node | null;
      // Also fires when the whole window loses the focus. Then the menu stays.
      if (!this.contains(to) && document.hasFocus()) this.behavior.close();
    });
  }

  connectedCallback() {
    super.connectedCallback();
    const read = () => this.behavior.configure({ options: readOptions(this) });
    this.observer = observeOptions(this, read);
    read();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer?.disconnect();
    this.behavior.close();
  }

  willUpdate() {
    if (this.behavior.state.disabled !== this.disabled) this.behavior.configure({ disabled: this.disabled });
  }

  updated() { this.sync(); }

  get open() { return this.behavior.state.open; }
  show() { this.act(() => this.behavior.open()); }
  close() { this.behavior.close(); }

  private get trigger() { return this.querySelector<HTMLElement>(':scope > [slot="trigger"]'); }

  /** Behavior to popover, focus and trigger. */
  private sync() {
    const list = this.renderRoot?.querySelector<HTMLElement>('[part="menu"]');
    if (!list) return;
    const { open, active } = this.behavior.state, { trigger } = this;
    trigger?.setAttribute('aria-haspopup', 'menu');
    trigger?.setAttribute('aria-expanded', String(open));
    if (open !== list.matches(':popover-open')) {
      if (!open && list.matches(':focus-within')) trigger?.focus();
      if (open) list.ariaLabel = trigger?.ariaLabel || trigger?.textContent?.trim() || null;
      if (this.isConnected) list.togglePopover(open);
    }
    const item = open && list.querySelector<HTMLElement>(`#option-${active}`);
    if (item && !item.matches(':focus')) item.focus();
  }

  render() {
    const { options } = this.behavior.state;
    const groups = options.map((o) => o.group).filter((g, i, all) => i === 0 || g !== all[i - 1]);
    let index = 0;
    return html`
      <span part="trigger" @mousedown=${(e: Event) => { if (this.open) e.preventDefault(); }}
        @click=${() => this.act(() => this.behavior.toggle())} @keydown=${this.onTriggerKey}>
        <slot name="trigger" @slotchange=${() => this.sync()}></slot></span>
      <div part="menu" role="menu" popover="manual" @mousedown=${(e: Event) => e.preventDefault()} @keydown=${this.onKey}>
        ${groups.map((group) => {
          const items = [];
          while (index < options.length && options[index]!.group === group) items.push(this.item(options[index]!, index++));
          return group ? html`<div role="group" aria-label=${group}><div part="group" aria-hidden="true">${group}</div>${items}</div>` : items;
        })}
      </div>`;
  }

  private item(option: Option, index: number) {
    return html`<div part="option" id="option-${index}" role="menuitem" tabindex="-1" aria-disabled=${option.disabled}
      @click=${() => this.behavior.choose(index)}>${option.label}</div>`;
  }

  /** Runs an action with the current properties, even if they were set just before. */
  private act(action: () => void) {
    this.willUpdate();
    action();
  }

  private onTriggerKey(e: KeyboardEvent) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    this.show();
    if (e.key === 'ArrowUp') this.behavior.move(Infinity);
  }

  private onKey(e: KeyboardEvent) {
    const b = this.behavior;
    const keys: Record<string, () => void> = {
      ArrowDown: () => b.move(1), ArrowUp: () => b.move(-1), Home: () => b.move(-Infinity), End: () => b.move(Infinity),
      Enter: () => b.choose(), ' ': () => b.choose(), Tab: () => b.close(), Escape: () => b.close(),
    };
    const typed = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key !== ' ' || b.searching());
    const action = typed ? () => b.search(e.key) : Object.hasOwn(keys, e.key) ? keys[e.key] : undefined;
    if (!action) return;
    action();
    if (e.key === 'Tab') return; // The focus is on the trigger again and moves on from there.
    e.preventDefault();
    e.stopPropagation();
  }
}
