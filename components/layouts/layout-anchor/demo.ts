import { create, demo } from '../../../catalog/demo';

/** One item that follows the controls, in a framed area. */
const area = create<HTMLElement>();
area.className = 'anchored';
area.setAttribute('layout', 'anchor');
area.innerHTML = '<div class="item">Item</div>';
const item = area.querySelector('.item')!;
demo(area, () => {
  for (const name of ['anchor', 'top', 'right', 'bottom', 'left', 'width', 'height']) {
    const { value } = document.querySelector<HTMLInputElement>(`#anchor-${name}`)!;
    if (value) item.setAttribute(name, value); else item.removeAttribute(name);
  }
});
