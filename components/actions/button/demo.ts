import type { LitElement } from 'lit';
import { checked, create, demo } from '../../../catalog/demo';

const button = create<LitElement & { tone: string | null; toggle: boolean }>();
const icon = document.querySelector('#anatomy [slot="icon"]')!.cloneNode(true) as Element;
button.append('Save');
demo(button, () => {
  if (checked('icon')) button.prepend(icon); else icon.remove();
  button.tone = checked('tone') ? 'error' : null;
  button.toggle = checked('toggle');
});
