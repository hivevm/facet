import type { Option } from './option';

export type { Option };

/**
 * Reads the <option> children (also in <optgroup>) of an element. selector: for elements with other
 * content that may contain options.
 */
export const readOptions = (host: Element, selector = 'option'): Option[] => [...host.querySelectorAll<HTMLOptionElement>(selector)].map((o) => {
  const group = o.closest('optgroup');
  return { value: o.value, label: o.label, group: group?.label ?? '', disabled: o.disabled || !!group?.disabled };
});

/** Reports changes that readOptions depends on. */
export function observeOptions(host: Element, changed: () => void): MutationObserver {
  const observer = new MutationObserver(changed);
  observer.observe(host, { childList: true, subtree: true, characterData: true, attributeFilter: ['value', 'label', 'disabled'] });
  return observer;
}
