/**
 * Interactive demo of a component page: the component in the stage follows the controls. Its
 * measurements have their own section.
 */
import type { LitElement } from 'lit';

type Demo = HTMLElement & { variant?: string; size?: string; disabled?: boolean };
const control = (id: string) => document.querySelector<HTMLInputElement>(`#demo #${id}`);
export const checked = (id: string) => !!control(id)?.checked;

/** The component of this page. Tag and demo are the same in every design. */
export const create = <T extends HTMLElement = LitElement>() =>
  document.createElement(document.querySelector<HTMLElement>('#stage')!.dataset.tag!) as T;

/** apply: for controls that only this component has. Gets the control that changed. */
export function demo(el: Demo, apply: (changed?: EventTarget | null) => void = () => {}) {
  const update = (e?: Event) => {
    for (const key of ['variant', 'size'] as const) if (control(key)) el[key] = control(key)!.value;
    if (control('disabled')) el.disabled = checked('disabled');
    apply(e?.target);
  };
  document.querySelector('#stage')!.append(el);
  document.querySelector('#demo')!.addEventListener('change', update);
  update();
}

const PEN = 'M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75z';
/**
 * A copy of the icon that the selector finds on the page, such as in the anatomy. A page without a
 * design has none, so it gets a pen, in the slot of the one it would have found.
 */
export function icon(selector: string, slot?: string): Element {
  const found = document.querySelector(selector);
  if (found) return found.cloneNode(true) as Element;
  const template = document.createElement('template');
  template.innerHTML = `<svg${slot ? ` slot="${slot}"` : ''} viewBox="0 0 24 24" aria-hidden="true"><path d="${PEN}"/></svg>`;
  return template.content.firstElementChild!;
}
