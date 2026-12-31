/**
 * Binding of the select: the field without an input, its keyboard and ARIA. Options, form and menu:
 * shared/options-field-element.ts. The entry of the installed design draws it; without one, it
 * renders headless. Icons of the design by their meaning: expand opens the list, collapse closes
 * it.
 */
import { html, nothing } from 'lit';
import { SelectBehavior } from './behavior';
import { OptionsFieldElement } from '../../shared/options-field-element';
import type { AriaTarget } from '../../shared/aria';
import { selectHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

/**
 * Reads its options from <option> and <optgroup> children. With multiple, <option selected> are
 * selected at first.
 */
export abstract class SelectElement extends OptionsFieldElement {
  protected static readonly component = 'select';
  declare protected readonly designIcon: DesignIcon<'select'>;
  /** Without a design: the headless select. An entry of the installed design replaces it. */
  static styles = selectHeadless;

  protected behavior = new SelectBehavior((reaction) => this.react(reaction));

  protected get control() { return this.find('control'); }

  /** What the field shows: the labels of the selected options. */
  protected get text(): string {
    const { options, values } = this.behavior.state;
    return values.map((v) => options.find((o) => o.value === v)?.label).filter(Boolean).join(', ');
  }

  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('.control'), named: !!this.label }, { control: this.renderRoot.querySelector<HTMLElement>('#menu'), named: !!this.label }];
  }

  render() {
    const { error, open, active, options } = this.behavior.state;
    const { text } = this;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${text ? 'populated' : ''}" @click=${() => this.act(() => this.behavior.toggle())}>
        <div part="control" class="control" role="combobox" tabindex=${this.disabled ? -1 : 0}
          aria-haspopup="listbox" aria-controls="menu" aria-expanded=${open} aria-activedescendant=${open ? `option-${active}` : nothing}
          aria-labelledby=${this.label ? 'label' : nothing} aria-describedby="support" aria-required=${this.required} aria-invalid=${!!error} aria-disabled=${this.disabled}
          @keydown=${this.onKey} @blur=${() => this.behavior.commit()}><span>${text}</span></div>
        <span part="label" id="label">${this.labelContent}</span>
        <svg part="icon" viewBox="0 0 24 24" aria-hidden="true">${this.designIcon(open ? 'collapse' : 'expand')}</svg>
      </div>
      ${this.menu(options.map((_, i) => i))}
      ${this.supportText(error, this.required)}`;
  }

  private onKey(e: KeyboardEvent) {
    if (e.isComposing) return;
    this.push();
    const b = this.behavior;
    const { open, multiple } = b.state;
    const keys: Record<string, () => void> = {
      Home: () => { b.open(); b.move(-Infinity); },
      End: () => { b.open(); b.move(Infinity); },
      ...(open ? {
        ArrowDown: () => b.move(1), ArrowUp: () => (e.altKey ? (multiple ? b.close() : b.select()) : b.move(-1)),
        PageDown: () => b.move(10), PageUp: () => b.move(-10),
        // With multiple, Tab only closes: the selection is what was chosen with Enter or Space.
        Enter: () => b.select(), ' ': () => b.select(), Tab: () => (multiple ? b.close() : b.select()), Escape: () => b.close(),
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
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    select: { defaults: 'variant'; icons: 'expand' | 'collapse' };
  }
}
