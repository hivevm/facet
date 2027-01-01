import type { LayoutAnchorElement } from './element';
import { create, demo } from '../../../catalog/demo';

/** One item that follows the controls, in a framed area. */
const layout = create<LayoutAnchorElement>();
layout.className = 'anchored';
layout.innerHTML = '<div class="item">Item</div>';
const item = layout.querySelector('.item')!;
demo(layout, () => {
  for (const name of ['anchors', 'top', 'right', 'bottom', 'left']) {
    const { value } = document.querySelector<HTMLInputElement>(`#anchor-${name}`)!;
    if (value) item.setAttribute(name, value); else item.removeAttribute(name);
  }
});
