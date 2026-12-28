/**
 * Interactive demo of a component page: the component in the stage follows the controls. Its
 * measurements have their own section.
 */
import type { LitElement } from 'lit';

type Demo = LitElement & { variant?: string; size?: string; disabled?: boolean };
const control = (id: string) => document.querySelector<HTMLInputElement>(`#demo #${id}`);
export const checked = (id: string) => !!control(id)?.checked;

/** The component of this page. Tag and demo are the same in every design. */
export const create = <T extends LitElement = LitElement>() =>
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
