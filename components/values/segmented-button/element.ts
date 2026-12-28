/** Binding of the segmented button: the markup, everything else comes from the common part with the radio area. A renderer adds the look. */
import { html, nothing } from 'lit';
import { SegmentedButtonBehavior } from './behavior';
import { ChoiceFieldElement } from '../../shared/choice-field';
import type { AriaTarget } from '../../shared/aria';

/** Reads its segments from <option> children. The label is the name for screen readers, it is not visible. */
export abstract class SegmentedButtonElement extends ChoiceFieldElement {
  protected behavior = new SegmentedButtonBehavior((reaction) => this.react(reaction));

  /** What a renderer adds in front of the label of the selected segment. */
  protected mark(): unknown { return nothing; }

  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('[part="group"]'), named: !!this.label }];
  }

  render() {
    const { selected, entry, state } = this.behavior;
    return html`<div part="group" role="radiogroup" aria-label=${this.label || nothing} aria-disabled=${this.disabled}>
      ${state.options.map((option, i) => html`
        <button part=${i === selected ? 'segment selected' : 'segment'} type="button" role="radio" aria-checked=${i === selected}
          tabindex=${i === entry ? 0 : -1} ?disabled=${this.disabled || option.disabled}
          @click=${() => this.choose(i)} @keydown=${(e: KeyboardEvent) => this.onKey(e, i)}>
          ${i === selected ? this.mark() : nothing}
          <span part="label">${option.label}</span>
        </button>`)}
    </div>`;
  }
}
