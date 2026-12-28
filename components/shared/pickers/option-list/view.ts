/**
 * The options of a select, option field or list of times: a part of the field, not an element of
 * its own (ARCH-views-render-into-host). The field renders them in its listbox, in its own shadow
 * root, so that its input names the active option with aria-activedescendant. The field moves the
 * active option and chooses on a press; the look comes from the menu styles of its design.
 */
import { html, type TemplateResult } from 'lit';
import type { Option } from '../../option';

export interface OptionListConfig {
  options: readonly Option[];
  /** Indices of the options that are shown, in their order. */
  visible: readonly number[];
  /** Index of the option that the keyboard is on, or -1. */
  active: number;
  isSelected(index: number): boolean;
  /** A press on an option that can be chosen. */
  select(index: number): void;
  /** Start of the ids of the options, followed by their index. */
  prefix?: string;
}

/**
 * The options, in groups with a heading where they have one. The label stands in a part of its own,
 * so that a mark beside it never covers it.
 */
export function optionList({ options, visible, active, isSelected, select, prefix = 'option-' }: OptionListConfig): TemplateResult {
  const groups = visible.map((i) => options[i]!.group).filter((g, i, all) => i === 0 || g !== all[i - 1]);
  const item = (option: Option, index: number) => html`<div part="option" id="${prefix}${index}" role="option" class=${index === active ? 'active' : ''}
    aria-selected=${isSelected(index)} aria-disabled=${option.disabled} @click=${() => select(index)}><span part="text">${option.label}</span></div>`;
  let at = 0;
  return html`${groups.map((group) => {
    const items = [];
    while (at < visible.length && options[visible[at]!]!.group === group) items.push(item(options[visible[at]!]!, visible[at++]!));
    return group ? html`<div role="group" aria-label=${group}><div part="group" aria-hidden="true">${group}</div>${items}</div>` : items;
  })}`;
}
